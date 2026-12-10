-- Team licences: a plan sold per member, the licence's number of members,
-- the people a team's owner invited by e-mail, and which person connected an
-- installation from their account.
--
-- A team plan says its smallest team (`min_members`); a personal plan has
-- none. A licence counts its members (1 for a personal one) and gets the
-- plan's seats for each. The owner is the licence's user and the first member;
-- the others are invited by address and become themselves once they sign in
-- with it. Removing a member frees the seats of the installations they
-- connected from their account.

ALTER TABLE app.plans ADD COLUMN min_members smallint
  CHECK (min_members BETWEEN 1 AND 1000);
ALTER TABLE app.plans ADD CONSTRAINT plans_team_is_subscription
  CHECK (min_members IS NULL OR kind = 'subscription');

ALTER TABLE app.licences ADD COLUMN members integer NOT NULL DEFAULT 1
  CHECK (members BETWEEN 1 AND 1000);
-- A team gets the plan's seats for each member: more than a person's hundred.
ALTER TABLE app.licences DROP CONSTRAINT licences_seats_check;
ALTER TABLE app.licences ADD CONSTRAINT licences_seats_check
  CHECK (seats BETWEEN 1 AND 100000);

CREATE TABLE app.licence_members (
  licence_id uuid NOT NULL REFERENCES app.licences(id) ON DELETE CASCADE,
  -- Lower case, as the owner typed it; how the member signs in.
  email text NOT NULL CHECK (email = lower(email) AND char_length(email) BETWEEN 3 AND 254),
  -- Set when the member first connects from their account.
  user_id uuid REFERENCES app.users(id) ON DELETE SET NULL,
  invited_at timestamptz NOT NULL,
  PRIMARY KEY (licence_id, email)
);
CREATE INDEX licence_members_email_idx ON app.licence_members (email);
CREATE INDEX licence_members_user_idx ON app.licence_members (user_id);

-- Who connected the installation from their account; null for one activated
-- with the key.
ALTER TABLE app.installations ADD COLUMN user_id uuid REFERENCES app.users(id) ON DELETE SET NULL;
CREATE INDEX installations_user_idx ON app.installations (licence_id, user_id) WHERE user_id IS NOT NULL;

ALTER TABLE app.licence_members ENABLE ROW LEVEL SECURITY;
