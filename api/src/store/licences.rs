//! `app.licences`. A licence is found by the hash of its key (activation)
//! or by its `lid` (refresh, deactivate, admin commands); the key itself is
//! never stored.

use sqlx::PgExecutor;
use time::OffsetDateTime;
use uuid::Uuid;

/// A licence with its plan's billing period (`term`).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LicenceRow {
    pub id: Uuid,
    pub lid: String,
    pub user_id: Option<Uuid>,
    pub customer_id: Option<Uuid>,
    pub plan_id: String,
    pub kind: String,
    pub status: String,
    pub revoke_reason: Option<String>,
    pub seats: i32,
    pub paid_until: Option<OffsetDateTime>,
    pub cancel_at_period_end: bool,
    /// The plan the subscription changes to at `paid_until`.
    pub next_plan_id: Option<String>,
    pub key_hint: String,
    pub key_version: i32,
    pub key_blocked_at: Option<OffsetDateTime>,
    pub note: Option<String>,
    pub created_at: OffsetDateTime,
    pub term: Option<String>,
}

/// A licence to insert. Complimentary licences have no customer and no
/// provider; the others have both.
#[derive(Debug, Clone)]
pub struct NewLicence<'a> {
    pub lid: &'a str,
    pub user_id: Option<Uuid>,
    pub customer_id: Option<Uuid>,
    pub plan_id: &'a str,
    pub kind: &'a str,
    pub seats: i32,
    /// A team's members; 1 for a person.
    pub members: i32,
    pub paid_until: Option<OffsetDateTime>,
    pub cancel_at_period_end: bool,
    pub provider: Option<&'a str>,
    pub provider_subscription_id: Option<&'a str>,
    /// A one-time purchase: the provider's payment (Stripe's payment intent).
    pub provider_order_id: Option<&'a str>,
    pub key_hash: &'a [u8],
    pub key_hint: &'a str,
    pub note: Option<&'a str>,
}

pub async fn insert(db: impl PgExecutor<'_>, new: &NewLicence<'_>) -> Result<Uuid, sqlx::Error> {
    sqlx::query_scalar!(
        "insert into app.licences
           (lid, user_id, customer_id, plan_id, kind, seats, paid_until, cancel_at_period_end,
            provider, provider_subscription_id, key_hash, key_hint, note, members,
            provider_order_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         returning id",
        new.lid,
        new.user_id,
        new.customer_id,
        new.plan_id,
        new.kind,
        new.seats,
        new.paid_until,
        new.cancel_at_period_end,
        new.provider,
        new.provider_subscription_id,
        new.key_hash,
        new.key_hint,
        new.note,
        new.members,
        new.provider_order_id,
    )
    .fetch_one(db)
    .await
}

/// What a sale was, for the operator's mail and the business event: the
/// licence's id, plan and kind, and what its latest checkout paid without tax
/// (the catalogue's price, or less for a change of plan), when it came from
/// one.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Sale {
    pub lid: String,
    pub plan_id: String,
    pub kind: String,
    pub amount_minor: Option<i64>,
    pub currency: Option<String>,
}

impl Sale {
    /// `EUR 6.00`, or `unknown` without a checkout's price.
    pub fn amount_text(&self) -> String {
        match (self.amount_minor, &self.currency) {
            (Some(minor), Some(currency)) => {
                format!("{currency} {}.{:02}", minor / 100, (minor % 100).abs())
            }
            _ => "unknown".to_owned(),
        }
    }
}

pub async fn sale_of(db: impl PgExecutor<'_>, id: Uuid) -> Result<Option<Sale>, sqlx::Error> {
    sqlx::query_as!(
        Sale,
        r#"select l.lid, l.plan_id, l.kind,
                  coalesce(c.amount_minor, p.amount_minor) as "amount_minor?", p.currency as "currency?"
           from app.licences l
           left join app.checkouts c on c.licence_id = l.id
           left join app.plan_prices p on p.id = c.price_id
           where l.id = $1
           order by (c.plan_id = l.plan_id) desc nulls last, c.completed_at desc nulls last
           limit 1"#,
        id,
    )
    .fetch_optional(db)
    .await
}

/// The provider's subscriptions of the active subscription licences whose
/// paid period ended before `before`.
pub async fn overdue_subscriptions(
    db: impl PgExecutor<'_>,
    provider: &str,
    before: OffsetDateTime,
) -> Result<Vec<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"select provider_subscription_id as "id!" from app.licences
           where kind = 'subscription' and status = 'active' and provider = $1
             and provider_subscription_id is not null and paid_until < $2
           order by paid_until"#,
        provider,
        before,
    )
    .fetch_all(db)
    .await
}

/// The licence of a one-time purchase, by the provider's payment, locked for
/// the rest of the transaction.
pub async fn find_by_order_for_update(
    db: impl PgExecutor<'_>,
    provider: &str,
    order: &str,
) -> Result<Option<Uuid>, sqlx::Error> {
    sqlx::query_scalar!(
        "select id from app.licences
         where provider = $1 and provider_order_id = $2
         for update",
        provider,
        order,
    )
    .fetch_optional(db)
    .await
}

/// The licence of a key hash, locked for the rest of the transaction.
pub async fn find_by_key_hash_for_update(
    db: impl PgExecutor<'_>,
    key_hash: &[u8],
) -> Result<Option<LicenceRow>, sqlx::Error> {
    sqlx::query_as!(
        LicenceRow,
        r#"select l.id, l.lid, l.user_id, l.customer_id, l.plan_id, l.kind, l.status,
                  l.revoke_reason, l.seats, l.paid_until, l.cancel_at_period_end, l.next_plan_id,
                  l.key_hint,
                  l.key_version, l.key_blocked_at, l.note, l.created_at, p."interval" as "term?"
           from app.licences l join app.plans p on p.id = l.plan_id
           where l.key_hash = $1
           for update of l"#,
        key_hash,
    )
    .fetch_optional(db)
    .await
}

pub async fn find_by_lid(
    db: impl PgExecutor<'_>,
    lid: &str,
) -> Result<Option<LicenceRow>, sqlx::Error> {
    sqlx::query_as!(
        LicenceRow,
        r#"select l.id, l.lid, l.user_id, l.customer_id, l.plan_id, l.kind, l.status,
                  l.revoke_reason, l.seats, l.paid_until, l.cancel_at_period_end, l.next_plan_id,
                  l.key_hint,
                  l.key_version, l.key_blocked_at, l.note, l.created_at, p."interval" as "term?"
           from app.licences l join app.plans p on p.id = l.plan_id
           where l.lid = $1"#,
        lid,
    )
    .fetch_optional(db)
    .await
}

/// The licence with this `lid`, locked for the rest of the transaction.
pub async fn find_by_lid_for_update(
    db: impl PgExecutor<'_>,
    lid: &str,
) -> Result<Option<LicenceRow>, sqlx::Error> {
    sqlx::query_as!(
        LicenceRow,
        r#"select l.id, l.lid, l.user_id, l.customer_id, l.plan_id, l.kind, l.status,
                  l.revoke_reason, l.seats, l.paid_until, l.cancel_at_period_end, l.next_plan_id,
                  l.key_hint,
                  l.key_version, l.key_blocked_at, l.note, l.created_at, p."interval" as "term?"
           from app.licences l join app.plans p on p.id = l.plan_id
           where l.lid = $1
           for update of l"#,
        lid,
    )
    .fetch_optional(db)
    .await
}

/// The user's licences, newest first.
pub async fn of_user(
    db: impl PgExecutor<'_>,
    user_id: Uuid,
) -> Result<Vec<LicenceRow>, sqlx::Error> {
    sqlx::query_as!(
        LicenceRow,
        r#"select l.id, l.lid, l.user_id, l.customer_id, l.plan_id, l.kind, l.status,
                  l.revoke_reason, l.seats, l.paid_until, l.cancel_at_period_end, l.next_plan_id,
                  l.key_hint,
                  l.key_version, l.key_blocked_at, l.note, l.created_at, p."interval" as "term?"
           from app.licences l join app.plans p on p.id = l.plan_id
           where l.user_id = $1
           order by l.created_at desc, l.lid"#,
        user_id,
    )
    .fetch_all(db)
    .await
}

/// Blocks the key: the licence is revoked (`key-blocked`, unless it was
/// already revoked for a refund) and stays so.
pub async fn block_key(
    db: impl PgExecutor<'_>,
    id: Uuid,
    at: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "update app.licences set
           key_blocked_at = coalesce(key_blocked_at, $2),
           revoke_reason = case when status = 'revoked' then revoke_reason else 'key-blocked' end,
           status = 'revoked',
           revoked_at = coalesce(revoked_at, $2)
         where id = $1",
        id,
        at,
    )
    .execute(db)
    .await
    .map(|_| ())
}

/// Records a refund: the licence is revoked (`refund`).
/// Revokes the licence for a refund; true when it was not revoked before.
pub async fn revoke_for_refund(
    db: impl PgExecutor<'_>,
    id: Uuid,
    at: OffsetDateTime,
) -> Result<bool, sqlx::Error> {
    let was = sqlx::query_scalar!(
        r#"with before as (select id, status from app.licences where id = $1 for update)
           update app.licences l set
             status = 'revoked', revoke_reason = 'refund', revoked_at = coalesce(l.revoked_at, $2)
           from before b
           where l.id = b.id
           returning b.status as "was!""#,
        id,
        at,
    )
    .fetch_optional(db)
    .await?;
    Ok(was.is_some_and(|status| status != "revoked"))
}

/// Replaces the key; returns the new key version. Installations activated
/// with the old key keep working: they have their own secrets.
pub async fn replace_key(
    db: impl PgExecutor<'_>,
    id: Uuid,
    key_hash: &[u8],
    key_hint: &str,
) -> Result<i32, sqlx::Error> {
    sqlx::query_scalar!(
        "update app.licences set key_hash = $2, key_hint = $3, key_version = key_version + 1
         where id = $1
         returning key_version",
        id,
        key_hash,
        key_hint,
    )
    .fetch_one(db)
    .await
}

/// What a provider's subscription decides about its licence.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SubscriptionLicence {
    pub id: Uuid,
    pub user_id: Option<Uuid>,
    pub plan_id: String,
    /// `subscription`; `one_time` once the lifetime plan replaced the
    /// subscription, which then says nothing about the licence any more.
    pub kind: String,
    pub status: String,
    pub revoke_reason: Option<String>,
    pub seats: i32,
    pub members: i32,
    pub paid_until: Option<OffsetDateTime>,
    pub cancel_at_period_end: bool,
    pub past_due_since: Option<OffsetDateTime>,
    pub ended_at: Option<OffsetDateTime>,
    /// The plan it changes to at `paid_until`, when that is scheduled.
    pub next_plan_id: Option<String>,
}

/// The licence of the provider's subscription, locked for the rest of the
/// transaction.
pub async fn find_by_subscription_for_update(
    db: impl PgExecutor<'_>,
    provider: &str,
    subscription: &str,
) -> Result<Option<SubscriptionLicence>, sqlx::Error> {
    sqlx::query_as!(
        SubscriptionLicence,
        "select id, user_id, plan_id, kind, status, revoke_reason, seats, members, paid_until,
                cancel_at_period_end, past_due_since, ended_at, next_plan_id
         from app.licences
         where provider = $1 and provider_subscription_id = $2
         for update",
        provider,
        subscription,
    )
    .fetch_optional(db)
    .await
}

/// Writes what reconciling the subscription decided: status, plan, paid
/// period, cancellation, overdue mark and end.
pub async fn apply_subscription(
    db: impl PgExecutor<'_>,
    licence: &SubscriptionLicence,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "update app.licences
         set status = $2, revoke_reason = $3, plan_id = $4, paid_until = $5,
             cancel_at_period_end = $6, past_due_since = $7, ended_at = $8, seats = $9,
             members = $10, next_plan_id = $11
         where id = $1",
        licence.id,
        licence.status,
        licence.revoke_reason,
        licence.plan_id,
        licence.paid_until,
        licence.cancel_at_period_end,
        licence.past_due_since,
        licence.ended_at,
        licence.seats,
        licence.members,
        licence.next_plan_id,
    )
    .execute(db)
    .await
    .map(|_| ())
}

/// A subscription's active licence, about to become the lifetime plan's:
/// its provider's subscription, locked for the rest of the transaction.
/// None when it is not an active subscription licence of `user_id` (any more).
pub async fn subscription_to_replace(
    db: impl PgExecutor<'_>,
    id: Uuid,
    user_id: Uuid,
    provider: &str,
) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"select provider_subscription_id as "id!" from app.licences
           where id = $1 and user_id = $2 and provider = $3 and kind = 'subscription'
             and status = 'active' and provider_subscription_id is not null
           for update"#,
        id,
        user_id,
        provider,
    )
    .fetch_optional(db)
    .await
}

/// Turns a subscription's licence into the lifetime plan's, paid by `order`:
/// the same licence id, key and installations, no end any more. The
/// subscription's id stays, so that its later events find the licence and
/// change nothing.
pub async fn make_lifetime(
    db: impl PgExecutor<'_>,
    id: Uuid,
    plan_id: &str,
    seats: i32,
    order: &str,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "update app.licences set kind = 'one_time', plan_id = $2, seats = $3, members = 1,
           provider_order_id = $4, paid_until = null, cancel_at_period_end = false,
           past_due_since = null, ended_at = null, next_plan_id = null
         where id = $1",
        id,
        plan_id,
        seats,
        order,
    )
    .execute(db)
    .await
    .map(|_| ())
}

/// The provider's subscription of a licence.
pub async fn subscription_of(
    db: impl PgExecutor<'_>,
    id: Uuid,
) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        "select provider_subscription_id from app.licences where id = $1",
        id
    )
    .fetch_optional(db)
    .await
    .map(Option::flatten)
}

/// The subscription the lifetime plan replaced on this licence, at its
/// provider.
pub async fn replaced_subscription(
    db: impl PgExecutor<'_>,
    id: Uuid,
) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"select provider_subscription_id as "id!" from app.licences
           where id = $1 and kind = 'one_time' and provider_subscription_id is not null"#,
        id,
    )
    .fetch_optional(db)
    .await
}

/// A person's paid personal plan that is active now.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LivePlan {
    pub id: Uuid,
    pub plan_id: String,
    /// `subscription` or `one_time`.
    pub kind: String,
    pub provider: Option<String>,
    pub provider_subscription_id: Option<String>,
}

/// The paid personal plan `user_id` has now: the lifetime one first, else
/// the newest subscription. A trial, a complimentary licence and a team's
/// are not plans of theirs.
pub async fn live_plan_of(
    db: impl PgExecutor<'_>,
    user_id: Uuid,
) -> Result<Option<LivePlan>, sqlx::Error> {
    sqlx::query_as!(
        LivePlan,
        "select l.id, l.plan_id, l.kind, l.provider, l.provider_subscription_id
         from app.licences l join app.plans p on p.id = l.plan_id
         where l.user_id = $1 and l.status = 'active'
           and l.kind in ('subscription', 'one_time') and p.min_members is null
         order by (l.kind = 'one_time') desc, l.created_at desc, l.lid
         limit 1",
        user_id,
    )
    .fetch_optional(db)
    .await
}

/// The last four characters of the licence's key.
pub async fn hint_of(db: impl PgExecutor<'_>, id: Uuid) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!("select key_hint from app.licences where id = $1", id)
        .fetch_optional(db)
        .await
}

/// The licences whose team invited `email` (lower case), newest first.
pub async fn of_member(
    db: impl PgExecutor<'_>,
    email: &str,
) -> Result<Vec<LicenceRow>, sqlx::Error> {
    sqlx::query_as!(
        LicenceRow,
        r#"select l.id, l.lid, l.user_id, l.customer_id, l.plan_id, l.kind, l.status,
                  l.revoke_reason, l.seats, l.paid_until, l.cancel_at_period_end, l.next_plan_id,
                  l.key_hint,
                  l.key_version, l.key_blocked_at, l.note, l.created_at, p."interval" as "term?"
           from app.licences l
           join app.plans p on p.id = l.plan_id
           join app.licence_members m on m.licence_id = l.id
           where m.email = $1
           order by l.created_at desc, l.lid"#,
        email,
    )
    .fetch_all(db)
    .await
}

/// A team licence's number of members (1 for a person).
pub async fn members_of(db: impl PgExecutor<'_>, id: Uuid) -> Result<Option<i32>, sqlx::Error> {
    sqlx::query_scalar!("select members from app.licences where id = $1", id)
        .fetch_optional(db)
        .await
}

/// What a mail about a licence reads when it is sent.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MailLicence {
    pub id: Uuid,
    pub user_id: Option<Uuid>,
    pub plan_id: String,
    pub kind: String,
    pub status: String,
    pub paid_until: Option<OffsetDateTime>,
    pub cancel_at_period_end: bool,
    pub past_due_since: Option<OffsetDateTime>,
    pub members: i32,
    pub key_hint: String,
    pub locale: Option<String>,
    pub created_at: OffsetDateTime,
    /// The plan's billing period (`month`, `year`).
    pub term: Option<String>,
    /// The plan the subscription changes to at `paid_until`.
    pub next_plan_id: Option<String>,
}

pub async fn find_for_mail(
    db: impl PgExecutor<'_>,
    id: Uuid,
) -> Result<Option<MailLicence>, sqlx::Error> {
    sqlx::query_as!(
        MailLicence,
        r#"select l.id, l.user_id, l.plan_id, l.kind, l.status, l.paid_until,
                  l.cancel_at_period_end, l.past_due_since, l.members, l.key_hint, l.locale,
                  l.created_at, p."interval" as "term?", l.next_plan_id
           from app.licences l join app.plans p on p.id = l.plan_id
           where l.id = $1"#,
        id,
    )
    .fetch_optional(db)
    .await
}

/// Whether the user ever had a paid licence, whatever became of it.
pub async fn ever_paid(db: impl PgExecutor<'_>, user_id: Uuid) -> Result<bool, sqlx::Error> {
    sqlx::query_scalar!(
        r#"select exists (select 1 from app.licences
           where user_id = $1 and kind in ('subscription', 'one_time')) as "exists!""#,
        user_id,
    )
    .fetch_one(db)
    .await
}

/// Whether the user has a paid licence that is active now.
pub async fn has_active_paid(db: impl PgExecutor<'_>, user_id: Uuid) -> Result<bool, sqlx::Error> {
    sqlx::query_scalar!(
        r#"select exists (select 1 from app.licences
           where user_id = $1 and kind in ('subscription', 'one_time') and status = 'active')
           as "exists!""#,
        user_id,
    )
    .fetch_one(db)
    .await
}

/// Ends the user's trials still running (a purchase replaces them): their
/// installations' next check says `ended`, and connecting from the account
/// picks the paid licence. How many ended.
pub async fn end_trials_of(
    db: impl PgExecutor<'_>,
    user_id: Uuid,
    now: OffsetDateTime,
) -> Result<u64, sqlx::Error> {
    sqlx::query!(
        "update app.licences set status = 'ended', ended_at = $2
         where user_id = $1 and kind = 'trial' and status = 'active'",
        user_id,
        now,
    )
    .execute(db)
    .await
    .map(|done| done.rows_affected())
}

/// The language of the licence's mails.
pub async fn set_locale(
    db: impl PgExecutor<'_>,
    id: Uuid,
    locale: &str,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "update app.licences set locale = $2 where id = $1",
        id,
        locale
    )
    .execute(db)
    .await
    .map(|_| ())
}
