/** Russian. Keys are English's (`messages/en.ts`), the strings are Russian. */
import { wordmark } from '../wordmark.ts';
import type { Messages } from './en.ts';

export default {
  language: { name: 'Русский' },
  site: {
    name: wordmark,
    skipToContent: 'Перейти к содержимому',
    account: 'Аккаунт',
    github: 'Исходный код на GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'На этой странице',
    themeSystem: 'Тема: как в системе. Переключить на светлую',
    themeLight: 'Тема: светлая. Переключить на тёмную',
    themeDark: 'Тема: тёмная. Переключить на системную',
    languageSwitch: 'Язык',
  },
  pages: {
    home: {
      title: wordmark,
      description: 'Расширение Chrome для сравнения и ревью кода.',
    },
    pro: {
      title: 'Тарифы Pro',
      description: 'Тарифы Pro и их цены.',
      heading: 'Тарифы Pro',
      listLabel: 'Тарифы Pro',
      perMonth: 'в месяц',
      perYear: 'в год',
      once: 'однократно',
      plusVat: '+ НДС',
      perMemberMonth: 'за участника в месяц',
      perMemberYear: 'за участника в год',
      fromMembers: '{price} за каждого от {count} участников',
      teamsHeading: 'Для команд',
      teamsIntro: 'Одна подписка на всю команду. Пригласите участников по почте — каждый подключит свои браузеры.',
      free: 'Бесплатно',
      freeNote: 'Бесплатно навсегда',
      choose: 'Выбрать тариф «{name}»',
      soon: 'Скоро',
      current: 'Ваш тариф',
      switch: 'Перейти на «{name}»',
      included: 'Входит в ваш тариф',
      notOpen: 'Покупка пока не открыта.',
      trial: 'Попробуйте Pro бесплатно {days} дн. Карта не нужна.',
      trialStart: 'Начать бесплатный пробный период',
      owned: 'У вас есть Pro.',
      manage: 'Управление лицензией',
      empty: 'Тарифов пока нет.',
      unavailable: 'Не удалось загрузить тарифы. Попробуйте позже.',
    },
    signIn: {
      title: 'Вход',
      description: 'Вход по адресу электронной почты.',
      heading: 'Вход',
      intro: 'Мы пришлём письмо со ссылкой для входа и кодом.',
      emailLabel: 'Адрес электронной почты',
      send: 'Отправить письмо',
      sent: 'Мы отправили ссылку для входа и код на {email}.',
      sentNote: 'Откройте ссылку в этом браузере или введите код здесь.',
      codeLabel: 'Код',
      verify: 'Войти',
      otherAddress: 'Указать другой адрес',
      signedIn: 'Вы вошли как {email}.',
      signOut: 'Выйти',
      unavailable: 'Вход сейчас недоступен.',
      or: 'или',
      google: 'Продолжить с Google',
      passwordLabel: 'Пароль',
      signInPassword: 'Войти',
      forgot: 'Забыли пароль?',
      noAccount: 'Ещё нет учётной записи?',
      signUp: 'Создать учётную запись',
      passwordChanged: 'Новый пароль сохранён.',
      errorEmail: 'Введите правильный адрес электронной почты.',
      errorSend: 'Не удалось отправить письмо. Попробуйте позже.',
      errorCode: 'Код неверный или истёк.',
      errorLink: 'Ссылка не сработала. Введите код из письма.',
      errorRate: 'Слишком много попыток. Попробуйте позже.',
      errorCredentials: 'Неверный адрес электронной почты или пароль.',
      errorUnconfirmed: 'Сначала подтвердите адрес: откройте ссылку или введите код из нашего письма.',
      errorFailed: 'Не удалось войти. Попробуйте позже.',
      errorGoogle: 'Не удалось войти через Google. Попробуйте ещё раз или выберите другой способ.',
      errorPasswordWeak: 'Пароль слишком простой. Выберите пароль длиннее.',
      errorPasswordLong: 'Пароль слишком длинный: не больше 72 символов.',
      errorPasswordMismatch: 'Пароли не совпадают.',
      errorInvite: 'Ссылка устарела или уже использована. Войдите с адресом, с которым вы платили.',
    },
    /** /sign-up/: новая учётная запись с паролем; ждёт владельца. */
    signUp: {
      title: 'Создать учётную запись',
      description: 'Создайте учётную запись по адресу электронной почты и паролю.',
      heading: 'Создать учётную запись',
      intro: 'Мы пришлём письмо, чтобы подтвердить адрес.',
      confirmLabel: 'Повторите пароль',
      submit: 'Создать учётную запись',
      haveAccount: 'Уже есть учётная запись?',
      signIn: 'Войти',
      errorExists: 'Учётная запись с этим адресом уже есть. Войдите в неё.',
    },
    /** /forgot-password/: письмо, чтобы задать новый пароль; ждёт владельца. */
    forgotPassword: {
      title: 'Забыли пароль',
      description: 'Получите письмо, чтобы задать новый пароль.',
      heading: 'Забыли пароль',
      intro: 'Мы пришлём письмо со ссылкой и кодом, чтобы задать новый пароль.',
      sent: 'Если учётная запись с адресом {email} есть, мы отправили на него ссылку и код.',
      verify: 'Продолжить',
      back: 'Вернуться ко входу',
      errorLink: 'Ссылка не сработала. Введите код из письма или запросите новое.',
    },
    /** /reset-password/: новый пароль после ссылки или кода из письма; ждёт владельца. */
    resetPassword: {
      title: 'Новый пароль',
      description: 'Выберите новый пароль для учётной записи.',
      heading: 'Новый пароль',
      intro: 'Выберите новый пароль для {email}.',
      passwordLabel: 'Новый пароль',
      confirmLabel: 'Повторите новый пароль',
      submit: 'Сохранить пароль',
      expired:
        'Эта страница работает только сразу после того, как вы открыли ссылку или ввели код из письма о сбросе пароля.',
      again: 'Запросить новое письмо',
      errorSame: 'Новый пароль должен отличаться от старого.',
      errorUpdate: 'Не удалось сохранить пароль. Попробуйте позже.',
    },
    /** /pro/connect/: подключение расширения к учётной записи; ждёт владельца. */
    connect: {
      title: 'Подключить расширение',
      description: 'Подключите расширение в этом браузере к своей учётной записи.',
      heading: 'Подключить расширение',
      working: 'Подключаем расширение в этом браузере…',
      connected: 'Готово: расширение в этом браузере получило вашу лицензию.',
      noExtension: 'Расширение не установлено в этом браузере или его версия не умеет подключаться.',
      noLicence: 'У вашей учётной записи пока нет активной лицензии.',
      seats: 'Лицензия уже активна во всех браузерах, которые она допускает. Сначала отключите один.',
      inactive: 'Лицензия не активна: подписка закончилась или ключ заблокирован.',
      failed: 'Не удалось подключить расширение. Попробуйте ещё раз или введите ключ лицензии в расширении.',
      keyNote: 'Вместо этого всегда можно ввести ключ лицензии в расширении.',
      plans: 'Посмотреть тарифы',
    },
    /** /pro/checkout/: покупка тарифа с учётной записью или без неё; ждёт владельца. */
    checkout: {
      title: 'Оформление покупки',
      description: 'Купите тариф с учётной записью или без неё.',
      heading: 'Оформление покупки',
      membersLabel: 'Участники',
      membersNote: 'Не меньше {count}. Число можно изменить на странице оплаты и потом.',
      signedInAs: 'Вы покупаете как {email}: лицензия будет в этой учётной записи.',
      notYou: 'Не вы?',
      pay: 'Перейти к оплате',
      guestNote:
        'Учётная запись не нужна: страница оплаты спросит адрес электронной почты, и лицензия будет в учётной записи на этот адрес. Если её ещё нет, мы пришлём письмо со ссылкой, чтобы её открыть.',
      payGuest: 'Купить без учётной записи',
      signInFirst: 'Войдите, чтобы купить: лицензия будет в вашей учётной записи.',
      signInToBuy: 'Войти и купить',
      continueHeading: 'Переходим к оплате',
      continueNote: 'Открываем страницу оплаты…',
      continue: 'Перейти к оплате',
      notForSale: 'Этот тариф сейчас купить нельзя.',
      plans: 'Посмотреть тарифы',
      errorUnavailable: 'Этот тариф сейчас купить нельзя.',
      errorOwned: 'У вас уже есть платный тариф. Перейдите на другой, а не покупайте второй.',
      errorMembers: 'Выберите от {min} до 1000 участников.',
      errorSignedOut: 'Вы больше не вошли. Войдите снова, чтобы купить.',
      errorGuestOff: 'Покупка без учётной записи сейчас недоступна. Войдите, чтобы купить.',
      errorPayments: 'Не удалось начать оплату. Попробуйте позже.',
      modalLabel: 'Оплата',
      modalClose: 'Закрыть',
      modalLoading: 'Загрузка формы оплаты…',
    },
    /** /pro/trial/: пробный период без карты; ждёт владельца. */
    trial: {
      title: 'Пробный период',
      description: 'Попробуйте Pro бесплатно, без карты.',
      heading: 'Пробный период',
      intro: 'Попробуйте Pro бесплатно {days} дн. Карта не нужна, и по окончании ничего не списывается.',
      signedInAs: 'Вы начинаете его как {email}. Один пробный период на адрес почты.',
      start: 'Начать бесплатный пробный период',
      signInNote: 'Войдите, чтобы начать: пробный период привязан к учётной записи, один на адрес почты.',
      signIn: 'Войти и начать',
      off: 'Сейчас бесплатный пробный период не предлагается.',
      plans: 'Посмотреть тарифы',
      startedHeading: 'Пробный период начался',
      startedNote: 'Он действует до {date}.',
      keyLabel: 'Ключ лицензии',
      keyNote: 'Скопируйте его сейчас: он показывается один раз. Для подключения из учётной записи ключ не нужен.',
      connect: 'Подключить расширение',
      errorUsed: 'Для этого адреса почты пробный период уже был.',
      errorNotEligible: 'Пробный период — для тех, кто ещё не покупал лицензию.',
      errorSignedOut: 'Вы больше не вошли. Войдите снова, чтобы начать пробный период.',
      errorUnavailable: 'Не удалось начать пробный период. Попробуйте позже.',
    },
    /** /pro/thanks/: возврат со страницы оплаты и страница после приглашения; ждёт владельца. */
    thanks: {
      title: 'Ваша покупка',
      description: 'Как прошла покупка.',
      heading: 'Ваша покупка',
      nothing:
        'Здесь нечего показать. Откройте эту страницу в браузере, где вы платили, или войдите с адресом, с которым вы платили.',
      open: 'Оплата подтверждается. Это занимает несколько секунд.',
      openGuest:
        'Когда она пройдёт, лицензия будет в учётной записи на адрес, с которым вы платили. Если её ещё нет, мы пришлём письмо со ссылкой, чтобы её открыть.',
      reload: 'Обновить страницу',
      waiting: 'Ждём подтверждения оплаты…',
      waitingSlow:
        'Подтверждение идёт дольше обычного. Обновите страницу через минуту: здесь будут ваш ключ лицензии и шаги подключения расширения.',
      handing: 'Включаем Pro в DevTab.Dev в этом браузере…',
      active: 'Pro теперь активен в DevTab.Dev.',
      hasLicence: 'В DevTab.Dev в этом браузере уже есть лицензия. Чтобы использовать эту, введите ключ в расширении.',
      expired: 'Время на оплату истекло.',
      done: 'Спасибо! Лицензия активна.',
      keyLabel: 'Ключ лицензии',
      keyNote: 'Скопируйте его сейчас: он показывается один раз. Его можно ввести в расширении вместо подключения.',
      keyHint: 'Ключ лицензии заканчивается на {hint}.',
      connect: 'Подключить расширение',
      connectNote: 'Подключите расширение в этом браузере к учётной записи — тогда ключ не нужен.',
      setPassword: 'Задать пароль',
      passwordNote: 'Необязательно: чтобы в следующий раз входить с паролем. Входить по письму можно всегда.',
      invited:
        'Проверьте почту: мы отправили на адрес, с которым вы платили, ссылку, чтобы открыть учётную запись. Лицензия там же, как и подключение расширения.',
      existing:
        'Лицензия в вашей учётной записи. Войдите с адресом, с которым вы платили, чтобы подключить расширение.',
      signIn: 'Войти',
      plans: 'Посмотреть тарифы',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Ваши лицензии',
      description: 'Ваши лицензии Pro и подписка.',
      heading: 'Ваши лицензии',
      signedInAs: 'Вы вошли как {email}.',
      none: 'В этой учётной записи нет лицензий.',
      noneNote: 'Покупали с другим адресом? Выйдите и войдите с ним.',
      plans: 'Посмотреть тарифы',
      listLabel: 'Лицензии',
      kindSubscription: 'Подписка',
      kindLifetime: 'Пожизненная',
      kindTrial: 'Бесплатный пробный период',
      kindComplimentary: 'Подарочная',
      statusActive: 'Активна',
      statusEnded: 'Закончилась',
      statusRevoked: 'Отозвана',
      renews: 'Продлится {date}.',
      // English placeholder, to be translated.
      nextPlan: '{name} starts on {date}.',
      endsOn: 'Закончится {date}.',
      endedOn: 'Закончилась {date}.',
      trialEnds: 'Пробный период закончится {date}.',
      noEnd: 'Без даты окончания.',
      lifetimeNote: 'Оплачена один раз: не продлевается, управлять подпиской не нужно.',
      trialNote: 'Пробный период заканчивается сам: отменять нечего, ничего не списывается.',
      complimentaryNote: 'Выдана без оплаты: управлять подпиской не нужно.',
      key: 'Ключ лицензии, заканчивается на {hint}',
      portal: 'Управление подпиской',
      portalNote:
        'Сменить тариф, отменить или возобновить подписку, обновить карту и получить счета можно на странице платёжного сервиса.',
      checkNow:
        'Изменения попадут в расширение при следующей проверке. Чтобы увидеть их сразу, нажмите в расширении «Проверить сейчас».',
      continueHeading: 'К вашей подписке',
      continueNote: 'Открываем страницу платёжного сервиса…',
      continue: 'Продолжить',
      errorNotFound: 'Этой лицензии нет в вашей учётной записи.',
      errorNoProvider: 'У этой лицензии нет подписки, которой можно управлять.',
      errorSignedOut: 'Вы больше не вошли. Войдите снова, чтобы управлять подпиской.',
      errorUnavailable: 'Не удалось открыть страницу платёжного сервиса. Попробуйте позже.',
      errorLoad: 'Не удалось загрузить лицензии. Попробуйте позже.',
      switchHeading: 'Переход на «{name}»',
      switchNow:
        'Сегодня вы платите цену тарифа «{name}» за вычетом неиспользованной части текущего тарифа. Сумма будет показана на следующей странице, до подтверждения.',
      switchLater:
        'Тариф «{name}» начнётся {date}, когда закончится оплаченный срок. Сегодня ничего не списывается и ничего не возвращается.',
      switchLaterNoDate:
        'Тариф «{name}» начнётся, когда закончится оплаченный срок. Сегодня ничего не списывается и ничего не возвращается.',
      switchLifetime:
        'Вы платите цену тарифа «{name}» один раз за вычетом неиспользованной части текущего тарифа. После этого подписка отменяется сама, и больше ничего не списывается.',
      switchSame: 'У вас уже тариф «{name}».',
      switchNothing: 'У вас тариф «{name}»: переходить не на что.',
      errorNotSubscription: 'У этой лицензии нет действующей подписки, с которой можно перейти.',
    },
    /** /terms/: условия использования; рабочий текст, ждёт владельца. */
    terms: {
      title: 'Условия использования',
      description:
        'Условия использования расширения DevTab.Dev, приложения-компаньона и этого сайта: тарифы, пробный период, лицензии, отмена, возврат и ответственность.',
      heading: 'Условия использования',
      updated: 'Обновлено: 11 декабря 2026',
      intro:
        'Добро пожаловать в DevTab.Dev. Сервис предоставляет {operator}. Устанавливая или используя расширение DevTab.Dev для Chrome, приложение-компаньон или этот сайт, вы соглашаетесь с этими условиями. Если вы не согласны, не пользуйтесь ими.',
      sections: [
        {
          heading: 'Что такое DevTab.Dev',
          paragraphs: ['DevTab.Dev — это расширение для Chrome, в котором есть:'],
          items: [
            'инструменты разработчика на странице новой вкладки, которые работают офлайн, в вашем браузере;',

            // English placeholder, to be translated.
            'an optional companion app on your computer that gives the extension your local repositories (files, changes, commits) and a terminal;',

            // English placeholder, to be translated.
            'Pro, a paid plan that adds memory to the tools (their history, saved options) and more; the plans page lists it all.',
          ],
        },
        {
          heading: 'Тарифы и цены',
          paragraphs: [
            // English placeholder, to be translated.
            'Every tool is free and works in full, without an account. Pro is a subscription paid monthly or annually, or Lifetime: paid once, with no renewal and no end date. Where team plans are offered, they are paid per member.',

            // English placeholder, to be translated.
            'Prices on the plans page are without VAT. The checkout adds the VAT that applies to you and shows the total before you pay.',
            // English placeholder, to be translated.
            'You can change your plan in your account. A change from monthly to annual, or to Lifetime, takes effect at once: you pay the new price less the unused part of the period you have paid for, and Lifetime ends the subscription. A change from annual to monthly takes effect when the paid year is over, with no refund.',
          ],
          items: [],
        },
        {
          heading: 'Бесплатный пробный период',
          paragraphs: [
            'Мы можем предлагать бесплатный пробный период Pro без карты на то число дней, которое указано на странице тарифов. Пробный период даётся один на адрес почты и требует учётной записи; после покупки он не предлагается. Он заканчивается сам, и ничего не списывается.',
          ],
          items: [],
        },
        {
          heading: 'Ваша учётная запись',
          paragraphs: [
            // English placeholder, to be translated.
            'The extension needs no account. The free trial and managing Pro need one on this website. Where it is offered, you can buy without signing in: the licence goes to the account of the e-mail address you pay with, and if there is none, we open one and e-mail you a link to it.',
            'Не сообщайте данные для входа другим: вы отвечаете за всё, что сделано с вашей учётной записью. Мы можем приостановить или закрыть учётную запись, нарушающую эти условия.',
          ],
          items: [],
        },
        {
          heading: 'Ключи лицензии',
          paragraphs: [
            // English placeholder, to be translated.
            'A purchase gives you a licence key that turns on Pro in the extension. A licence works in a limited number of browsers at a time; deactivating Pro in one of them in the extension frees its place.',
            'Не публикуйте и не перепродавайте свой ключ. Мы можем отозвать ключ, который выложен в открытый доступ, а лицензия прекращается, когда платёж за неё возвращён или оспорен.',
          ],
          items: [],
        },
        {
          heading: 'Допустимое использование',
          paragraphs: ['Вы обязуетесь не:'],
          items: [
            'обходить проверку лицензии, которая включает Pro, и не помогать в этом другим;',
            'использовать DevTab.Dev для чего-либо незаконного, вредного или вводящего в заблуждение;',
            'мешать работе наших серверов или их использованию другими людьми и не перегружать их.',
          ],
        },
        {
          heading: 'Платежи',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, as the checkout shows before you pay. Link’s terms apply to the sale, the receipts and payment support, and your bank statement may name Link. We never see or store your card details.',
          ],
          items: [],
        },
        {
          heading: 'Продление и отмена',
          paragraphs: [
            // English placeholder, to be translated.
            'A subscription renews at the end of each period until you cancel it. You can cancel at any time from your account; Pro stays on until the end of the period you paid for. Lifetime does not renew: there is nothing to cancel.',
            'Когда Pro заканчивается, ничего из сохранённого вами в расширении не удаляется.',
          ],
          items: [],
        },
        {
          heading: 'Возврат средств',
          paragraphs: [
            // English placeholder, to be translated.
            'If you are a consumer in the EU, the law may give you 14 days to withdraw from a purchase; these terms do not take that right away, and you are not asked to give it up at checkout. Beyond that, a period that has started is not refunded.',

            // English placeholder, to be translated.
            'If Pro does not work as described, write to us at {email} and we will put it right or refund you. You can also ask Link, which sold it, about a payment; in some cases Link refunds one itself.',
          ],
          items: [],
        },
        {
          heading: 'Исходный код и название',
          paragraphs: [
            'Исходный код расширения опубликован по лицензии Fair Core License (FCL-1.0-ALv2). Эти условия не сужают права, которые эта лицензия даёт на код. Название DevTab.Dev и его значки не лицензируются: собственная сборка должна выходить под собственным названием.',
          ],
          items: [],
        },
        {
          heading: 'Ваше содержимое',
          paragraphs: [
            'То, что вы вводите, вставляете или открываете в инструментах, а также ваши репозитории остаются вашими и на вашем компьютере. Мы их не получаем; что мы получаем, сказано в политике конфиденциальности.',
          ],
          items: [],
        },
        {
          heading: 'Отсутствие гарантий и наша ответственность',
          paragraphs: [
            'Инструменты и проверка изменений работают на вашем компьютере; проверяйте их результаты, прежде чем на них полагаться. DevTab.Dev предоставляется «как есть», без гарантий, кроме тех, которых требует закон.',
            'В той мере, в какой это допускает закон, мы не отвечаем за потерю данных, прибыли или бизнеса и за косвенный ущерб, а наша общая ответственность ограничена суммой, которую вы заплатили нам за последние 12 месяцев. Это не ограничивает ответственность за умысел, грубую неосторожность, вред жизни, телу или здоровью, а также там, где закон не допускает ограничения.',
          ],
          items: [],
        },
        {
          heading: 'Прекращение',
          paragraphs: [
            'Вы можете перестать пользоваться DevTab.Dev в любой момент. Мы можем приостановить или прекратить ваш доступ, если вы нарушаете эти условия.',
          ],
          items: [],
        },
        {
          heading: 'Изменения условий',
          paragraphs: [
            'Мы можем менять эти условия; дата вверху показывает, когда они менялись в последний раз. Об изменении, которое касается платной подписки, мы сообщим по почте до того, как оно вступит в силу.',
          ],
          items: [],
        },
        {
          heading: 'Применимое право',
          paragraphs: [
            'К этим условиям применяется право Германии без учёта его коллизионных норм. Если вы потребитель в ЕС, вы также сохраняете защиту, которую дают императивные законы вашей страны.',
            'Эти условия написаны на английском языке; переводы приводятся для удобства, и преимущественную силу имеет английский текст.',
          ],
          items: [],
        },
        {
          heading: 'Контакты',
          paragraphs: ['Вопросы об этих условиях: {email} или {site}.'],
          items: [],
        },
      ],
    },
    /** /privacy/: политика конфиденциальности; рабочий текст, ждёт владельца. */
    privacy: {
      title: 'Политика конфиденциальности',
      description:
        'Какие данные собирают расширение DevTab.Dev, приложение-компаньон и этот сайт, зачем, где и сколько они хранятся и как воспользоваться своими правами.',
      heading: 'Политика конфиденциальности',
      updated: 'Обновлено: 11 декабря 2026',
      intro:
        'DevTab.Dev устроен так, чтобы ваша работа оставалась на вашем компьютере. Эта политика объясняет, что расширение, приложение-компаньон и этот сайт делают с данными и что немногое мы всё же получаем.',
      sections: [
        {
          heading: 'Кто отвечает за данные',
          paragraphs: [
            'Оператор ваших персональных данных — {operator}. По любым вопросам об этой политике пишите на {email}.',
          ],
          items: [],
        },
        {
          heading: 'Расширение',
          paragraphs: [
            'Инструменты работают в вашем браузере и никогда не отправляют то, что вы в них вводите, вставляете или открываете. Ваши настройки и история инструментов, пока вы её ведёте, хранятся в хранилище расширения на вашем устройстве; секреты в истории хранятся только в зашифрованном виде, с мастер-паролем. Вы можете удалить их в любой момент в расширении.',
            'Расширение не запрашивает доступ к сайтам, которые вы посещаете, ничего не внедряет в веб-страницы и не содержит кода аналитики, рекламы или слежки. Весь его код поставляется вместе с ним; оно не загружает код из интернета.',

            // English placeholder, to be translated.
            'Pro plans. In the free version the extension downloads the list of Pro plans from our server only when you press See plans or Try again; with Pro it also refreshes the list when you open Settings and the list is older than a day. The request names at most the language the extension is shown in, and nothing else about you or what you do in the tools; your browser adds only what it adds to any request (your IP address and the browser’s name and version).',

            // English placeholder, to be translated.
            'Pro licence. When you activate Pro, the extension sends the licence key you entered and a random number it creates for this installation to our licence server, to confirm the purchase. After that, about once a week while you use the extension, it sends only the licence number, that installation number and a random secret issued for it; the answer says whether Pro is still on, or, when a licence has ended, gives the one that replaced it in your account. It also downloads the public keys it checks these answers with. It never sends anything you type, paste or open in the tools, your settings or your history. Deactivating Pro in Settings removes the licence from this browser and frees the installation on the server.',
            'Подключение с этого сайта. С расширением могут говорить только страницы этого сайта. Когда вы вошли в учётную запись и подключаете Pro отсюда, страница спрашивает у расширения номер установки и включён ли Pro и передаёт ему активацию, созданную для вашей учётной записи; после покупки без учётной записи она передаёт ключ лицензии, который только что показала вам.',
            // English placeholder, to be translated.
            'Scratches. Scratch files are kept in the extension’s storage on your device. With the companion connected they are also kept as files in its folder on your computer, unless you turn that off in Settings. If you turn on Chrome sync for them there, Chrome copies them through your Google account to your other computers; that copy is between you and Google, and we do not receive it.',
          ],
          items: [],
        },
        {
          heading: 'Для чего нужны разрешения расширения',
          paragraphs: [
            // English placeholder, to be translated.
            'Each permission is used only for the feature named here. The optional ones are asked for only when you switch that feature on, and can be removed again; what they read is never sent to us or to anyone else.',
          ],
          items: [
            // English placeholder, to be translated.
            'storage: keeps your settings and your work in the extension on your device; with Chrome sync only the scratches, and only if you turn that on;',
            'search: отправляет поисковый запрос, который вы вводите на новой вкладке, в поисковую систему, выбранную в Chrome;',
            'topSites и favicon (необязательные): плитки «Самые посещаемые» и значки сайтов;',
            'history (необязательное): плитки «Недавно открытые»; расширение никогда не меняет вашу историю;',
            'sessions и tabs (необязательные): плитки «Недавно закрытые», только с этого устройства;',

            // English placeholder, to be translated.
            'nativeMessaging (optional): talking to the companion app on your computer, for your projects and the terminal; asked for when you connect it;',
            'замена страницы новой вкладки: расширение показывает свою стартовую страницу на каждой новой вкладке.',
          ],
        },
        {
          heading: 'Chrome Web Store: Limited Use (ограниченное использование)',
          paragraphs: [
            'Использование информации, полученной через разрешения расширения, соответствует Chrome Web Store User Data Policy, включая требования Limited Use. Мы используем такую информацию только для работы функций, описанных выше; мы не продаём её, не передаём другим, кроме случаев, когда это нужно для этих функций, для безопасности или по закону, не используем её для рекламы и для оценки платёжеспособности или выдачи кредитов. Никакой человек её не читает.',
          ],
          items: [],
        },
        {
          heading: 'Приложение-компаньон',
          paragraphs: [
            // English placeholder, to be translated.
            'The companion app runs on your computer and talks only to the extension, through Chrome’s native messaging. It makes no network requests of its own and sends us nothing: when you push or fetch, your own git talks to your remote, as git always does.',
            // English placeholder, to be translated.
            'It opens only the repositories you add and the files you open with it yourself, and changes files only where you allow writing. The local history of your files and the copies it makes before a change stay in its folder on your computer.',
            // English placeholder, to be translated.
            'The terminal is off until you allow it. Then the extension can open shells on your computer: it passes on what you type in the terminal and shows what the programs print. The companion keeps the recent output of each session in memory so that a closed tab can show it again. None of it is sent to us.',
          ],
          items: [],
        },
        {
          heading: 'Ваша учётная запись на этом сайте',
          paragraphs: [
            // English placeholder, to be translated.
            'You need an account only for Pro: for the free trial and to manage a purchase. If you buy without signing in, we open one for the e-mail address you pay with. For it we keep:',
          ],
          items: [
            'ваш адрес почты и способ входа; при входе через Google — имя и адрес, которые передаёт Google;',
            'когда учётная запись была создана и когда в неё входили в последний раз;',
            'ваши сеансы входа с IP-адресом и браузером, откуда они пришли, а также журнал событий входа, который ведёт наша служба входа.',
          ],
        },
        {
          heading: 'Покупки',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, which takes the payments. Your card details, billing address and country stay with Stripe, never with us. We send Stripe only a random number for the checkout, the price you chose, the language of the checkout, the addresses to return you to our website and, if you are signed in, the e-mail address of your account. You enter anything else at Stripe yourself.',
            'От Stripe мы храним номер клиента, который связывает вашу учётную запись с вашими платежами, чтобы вы могли управлять подпиской, и события платежей, содержащие ваш адрес почты, — 90 дней.',
          ],
          items: [],
        },
        {
          heading: 'Лицензии',
          paragraphs: [
            'По каждой лицензии мы храним её номер и то, кому она принадлежит, случайные номера установок, активированных с ней, а также когда каждая была активирована и проверена в последний раз. Мы ничего не храним о том, как вы пользуетесь инструментами. Ключи лицензий хранятся только в виде хешей. Наш сервер лицензий не хранит IP-адреса; он держит их в памяти несколько минут, чтобы ограничить, как часто один адрес может к нему обращаться.',
            // English placeholder, to be translated.
            'For a free trial we also keep a hash of the e-mail address, from which the address cannot be read, so that each address gets one trial. It stays when the account is deleted.',
          ],
          items: [],
        },
        {
          heading: 'Письма',
          paragraphs: [
            // English placeholder, to be translated.
            'We send e-mails you need: to sign in or set a password, after a purchase, and about your subscription or trial. They go through our mail service.',
          ],
          items: [],
        },
        {
          heading: 'Аналитика и cookie',
          paragraphs: [
            'Этот сайт может использовать Google Analytics 4, который может загружаться через Google Tag Manager, для подсчёта посещений. Пока вы не разрешили аналитику, он получает только запросы без cookie и без идентификатора. Посетителей из ЕС сначала спрашивают; чтобы узнать, из ЕС ли вы, сайт обращается к нашему собственному серверу, который отвечает только «да» или «нет». В политике cookie перечислены все cookie и сохранённые значения, и там же вы можете изменить свой выбор.',
          ],
          items: [],
        },
        {
          heading: 'На каком основании мы можем использовать ваши данные',
          paragraphs: ['В соответствии с GDPR (Общий регламент по защите данных) мы опираемся на:'],
          items: [
            'исполнение нашего договора с вами: учётная запись, покупки, лицензии и нужные для них письма;',
            'ваше согласие: аналитика, которое вы можете отозвать в любой момент;',
            'наши законные интересы: безопасность сервисов и ограничение злоупотреблений;',
            'требования закона: хранение записей о покупках столько, сколько требует налоговое право.',
          ],
        },
        {
          heading: 'Кто ещё обрабатывает данные',
          paragraphs: ['Мы пользуемся этими службами, каждой только для её части:'],
          items: [
            'Supabase: наша база данных и вход;',
            'Google: вход через Google, если вы его выберете, и Google Analytics и Google Tag Manager, если вы их разрешите;',
            'Stripe (и Link, если подписку продаёт Stripe): платежи;',
            'наш хостинг-провайдер, наша почтовая служба и зашифрованные резервные копии.',
          ],
        },
        {
          heading: 'Как долго мы храним данные',
          paragraphs: [
            'Вашу учётную запись и лицензии — пока вы сохраняете учётную запись; события платежей — 90 дней; записи о покупках — столько, сколько требует закон. То, что хранят расширение и приложение-компаньон, остаётся на вашем компьютере, пока вы не удалите это.',
          ],
          items: [],
        },
        {
          heading: 'Ваши права',
          paragraphs: [
            // English placeholder, to be translated.
            'You may ask us for a copy of your data, to correct or delete it, to restrict or object to its use, and to receive it in a portable form; you may withdraw a consent at any time. To delete your account and its data, write to {email} from the address of the account: we delete it within 30 days, except the records of purchases the law requires us to keep and the hash a free trial leaves. You can delete what the extension and the companion app store on your computer yourself, in their settings or by removing them. You may also complain to a data protection authority.',
          ],
          items: [],
        },
        {
          heading: 'Безопасность',
          paragraphs: [
            'Всё, чем мы обмениваемся, передаётся по HTTPS. Мы собираем как можно меньше, ничего не продаём и не передаём данные ни рекламодателям, ни брокерам данных.',
          ],
          items: [],
        },
        {
          heading: 'Дети',
          paragraphs: [
            'DevTab.Dev — инструмент для разработчиков программ, он не предназначен для детей младше 16 лет. Мы сознательно не собираем их данные; если вы считаете, что ребёнок передал нам данные, напишите на {email}, и мы их удалим.',
          ],
          items: [],
        },
        {
          heading: 'Изменения политики',
          paragraphs: [
            'Мы можем обновлять эту политику; дата вверху показывает, когда она менялась в последний раз. Эта политика написана на английском языке; переводы приводятся для удобства, и преимущественную силу имеет английский текст.',
          ],
          items: [],
        },
      ],
    },
    cookies: {
      title: 'Политика cookie',
      description: 'Какие cookie и сохранённые данные использует этот сайт и как выбрать, что разрешить.',
      heading: 'Политика cookie',
      updated: 'Обновлено: декабрь 2026',
      intro:
        'На этой странице объясняется, какие cookie и похожие сохранённые данные использует этот сайт, зачем и как вы можете выбрать, что разрешить.',
      whatTitle: 'Что такое cookie?',
      whatText:
        'Cookie — это небольшие файлы, которые сайт хранит в вашем браузере. Этот сайт также хранит несколько значений в локальном хранилище браузера: для вас оно работает так же, поэтому на этой странице они тоже перечислены.',
      categoriesTitle: 'Категории',
      categories: {
        essential:
          'Нужны, чтобы сайт работал: вход в учётную запись, покупка и запоминание ваших выборов здесь, например темы и этого согласия. Их нельзя отключить, и они появляются, только когда вы пользуетесь тем, что их требует.',
        analytics:
          'Позволяют считать посещения и видеть, какие страницы читают, чтобы мы могли улучшать сайт. Мы используем Google Analytics 4, который может загружаться через Google Tag Manager. Пока вы их не разрешили, он получает только запросы без cookie и без идентификатора.',
        marketing:
          'Позволили бы партнёрам показывать вам подходящую рекламу. Этот сайт рекламы не показывает и сейчас таких cookie не устанавливает.',
        personalization:
          'Позволили бы сайту помнить больше ваших предпочтений. Сейчас этот сайт таких cookie не устанавливает.',
      },
      listTitle: 'Что мы храним',
      tableName: 'Название',
      tablePurpose: 'Назначение',
      tableDuration: 'Срок',
      tableCategory: 'Категория',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Ваш выбор на этой странице или в баннере (локальное хранилище)',
          duration: 'Пока вы не очистите',
          category: 'Необходимые',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'Тема, выбранная вами в шапке сайта (локальное хранилище)',
          duration: 'Пока вы не очистите',
          category: 'Необходимые',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Сохраняет ваш вход в учётную запись',
          duration: 'Пока вы не выйдете',
          category: 'Необходимые',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose: 'Завершает вход или установку нового пароля по отправленному нами письму',
          duration: '1 час',
          category: 'Необходимые',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Показывает ваш лицензионный ключ после покупки без учётной записи',
          duration: '1 день',
          category: 'Необходимые',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (в том числе через Google Tag Manager): отличает посещения друг от друга, только если вы разрешили аналитику',
          duration: '2 года',
          category: 'Аналитика',
        },
      },
      manageTitle: 'Ваш выбор',
      manageText:
        'Меняйте то, что вы разрешаете, в любое время здесь. Также можно удалить cookie и сохранённые данные в настройках браузера.',
      manageNone: 'Этот сайт не использует ни аналитику, ни рекламу: выбирать нечего.',
      manageNoScript: 'Для выбора нужен JavaScript, а в этом браузере он отключён.',
      contactTitle: 'Вопросы',
      contactText: 'Если у вас есть вопрос о cookie на этом сайте, напишите нам.',
    },
  },
  /** Ссылки между юридическими страницами: под каждой из них и в подвале. */
  legal: {
    label: 'Правовая информация',
    related: 'Читайте также',
  },
  consent: {
    label: 'Настройки cookie',
    title: 'Настройки cookie',
    text: 'Мы используем cookie, чтобы видеть, как используется сайт, и улучшать его. Выберите, какие из них разрешить.',
    acceptAll: 'Принять все',
    rejectAll: 'Отклонить все',
    customise: 'Настроить',
    save: 'Сохранить мой выбор',
    saved: 'Ваш выбор сохранён.',
    policy: 'Политика cookie',
    settings: 'Настройки cookie',
    alwaysActive: 'Всегда включены',
    categories: {
      essential: { name: 'Необходимые', description: 'Нужны, чтобы сайт работал. Их нельзя отключить.' },
      analytics: { name: 'Аналитика', description: 'Помогают нам видеть, как посетители пользуются сайтом.' },
      marketing: { name: 'Маркетинг', description: 'Использовались бы для подходящей рекламы. Сейчас их нет.' },
      personalization: { name: 'Персонализация', description: 'Помнили бы больше ваших предпочтений. Сейчас их нет.' },
    },
  },
  // Working translation (landing-copy), awaiting the owner.
  landing: {
    nav: {
      label: 'Главное меню',
      menu: 'Меню',
      features: 'Возможности',
      how: 'Как это работает',
      review: 'Проверка',
      pro: 'Pro',
      getExtension: 'Добавить в Chrome',
    },
    hero: {
      badge: 'Расширение для Chrome',
      badgeNote: 'ранняя версия',
      title1: 'Инструменты разработчика',
      title2: 'в каждой новой вкладке,',
      title3: 'и без сети.',
      sub: 'JSON, JWT, Base64, хеши, регулярные выражения, сравнения и ещё 38 инструментов открываются вместе с вкладкой. Сравнивайте код в настоящем редакторе и просматривайте изменения, которые ваши кодинг-агенты внесли в локальные репозитории.',
      ctaPrimary: 'Добавить в Chrome',
      ctaSecondary: 'Посмотреть инструменты',
      imageAlt: 'Терминал во вкладке Chrome, поверх него открыт инструмент JWT',
      stats: [
        { value: '44', label: 'инструмента' },
        { value: '6', label: 'языков' },
        { value: '0', label: 'серверов не нужно' },
      ],
    },
    // English placeholder, to be translated.
    soon: 'Soon in the Chrome Web Store',
    tools: {
      label: 'В расширении',
      items: [
        'JSON',
        'JWT',
        'Base64',
        'UUID',
        'Hash',
        'RegExp',
        'Unix Time',
        'Text Diff',
        'Cron',
        'SQL Formatter',
        'QR Code',
        'Subnet',
      ],
    },
    features: {
      eyebrow: 'Возможности',
      title1: 'Всё, что нужно разработчику,',
      title2: 'в одной вкладке.',
      body: 'DevTab.Dev заменяет страницу новой вкладки рабочим местом разработчика: инструменты без сети, редактор для сравнения кода, ваши локальные проекты и терминал.',
      items: [
        {
          label: 'Офлайн',
          title: 'Работает без сети',
          body: 'Каждый инструмент работает в браузере. Ничто из того, что вы вводите, вставляете или открываете, никуда не отправляется.',
        },
        {
          label: 'Проверка',
          title: 'Видно, что изменили агенты',
          body: 'С приложением-компаньоном на macOS или Linux: изменения в ваших репозиториях, коммиты, ветки и история каждого файла.',
        },
        {
          label: 'Быстро',
          title: 'Открывается вместе с вкладкой',
          body: 'Вставьте текст в новую вкладку, и DevTab.Dev откроет подходящий инструмент. Или найдите инструмент и нажмите Enter.',
        },
        {
          label: 'Приватно',
          title: 'Аккаунт не нужен',
          body: 'Все 44 инструмента бесплатны и полнофункциональны, без аккаунта. Pro добавляет историю, сохранённые настройки и другое.',
        },
      ],
    },
    how: {
      eyebrow: 'Как это работает',
      title1: 'Три шага',
      titleEm: 'к спокойной',
      title2: 'работе.',
      body: 'Установите расширение, откройте новую вкладку и подключите компаньон, когда понадобятся и ваши проекты.',
      steps: [
        {
          title: 'Установите расширение',
          body: 'Добавьте его из Chrome Web Store. Доступа к посещаемым вами сайтам оно не просит.',
          imageAlt: 'Новая вкладка после установки: найдите инструмент или вставьте текст',
        },
        {
          title: 'Откройте новую вкладку',
          body: 'Инструменты уже там. Найдите нужный или вставьте текст, и DevTab.Dev выберет инструмент сам.',
          imageAlt: 'Инструменты в новой вкладке',
        },
        {
          title: 'Проверьте перед коммитом',
          body: 'Установите приложение-компаньон на macOS или Linux и просмотрите изменения в локальных репозиториях до коммита.',
          imageAlt: 'Просмотр изменений проекта перед коммитом',
        },
      ],
    },
    review: {
      eyebrow: 'Проверка',
      title1: 'Каждое изменение агента —',
      title2: 'до того, как вы его закоммитите.',
      body: 'Проекты показывают ваши локальные git-репозитории в браузере: файлы, что изменилось, коммиты, ветки и историю. Компаньон читает их на вашем компьютере; ничто его не покидает.',
      points: [
        'Сравнения рядом и в одной колонке в настоящем редакторе',
        'Коммит, pull и переключение веток прямо из браузера',
        'Git log, blame и история любых строк',
      ],
      imageAlt: 'Две версии файла рядом',
    },
    companion: {
      eyebrow: 'Компаньон',
      title1: 'Ваши проекты и терминал',
      title2: 'с вашего компьютера.',
      body: 'Компаньон — бесплатная программа, которая даёт расширению ваши локальные репозитории и терминал. Она работает на вашем компьютере и не открывает сетевых портов.',
      preview: 'предварительная версия',
      download: 'Скачать для {system}, {processor}',
      install: 'Как установить',
      checksums: 'Контрольные суммы',
      version: 'Версия {version}',
    },
    plans: {
      eyebrow: 'Тарифы',
      title1: 'Начните бесплатно,',
      title2: 'Pro — когда понадобится больше.',
      body: 'Каждый инструмент остаётся бесплатным и полным. Pro запоминает вашу работу и экономит шаги. Цены — на странице тарифов.',
      freeName: 'Free',
      freeNote: 'Все инструменты, без ограничения по времени',
      freeFeatures: ['Все 44 инструмента, каждая функция целиком', 'Сравнение кода рядом', 'Аккаунт не нужен'],
      proName: 'Pro',
      proBadge: 'Пробный период',
      proNote: 'Ваша работа сохраняется',
      proFeatures: [
        'История инструментов и сохранённые настройки',
        'Профили редактора для каждого проекта',
        'Сеансы терминала, которые продолжают работать',
      ],
      cta: 'Смотреть тарифы',
    },
    cta: {
      eyebrow: 'Начало работы',
      title1: 'Пусть новая вкладка',
      titleEm: 'работает',
      title2: 'на вас.',
      body: 'Добавьте DevTab.Dev в Chrome и откройте новую вкладку.',
      // English placeholder, to be translated.
      soonBody: 'DevTab.Dev is on its way to the Chrome Web Store.',
      button: 'Добавить в Chrome',
      note: 'Бесплатно, аккаунт не нужен',
    },
    footer: {
      tagline: 'Инструменты разработчика в каждой новой вкладке.',
      status: 'Все инструменты работают без сети',
      product: 'Продукт',
      account: 'Аккаунт',
      openSource: 'Открытый исходный код',
      repoExtension: 'Расширение',
      companion: 'Скачать компаньон',
      repoCompanion: 'Компаньон',
      repoWebsite: 'Сайт',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. Все права защищены.',
    },
  },
  tools: {
    draft: 'Черновик',
    draftNote: 'Эта страница — черновик: её текст ждёт утверждения и может измениться.',
    settingsTable: {
      setting: 'Настройка',
      does: 'Что делает',
      values: 'Значения',
      default: 'По умолчанию',
    },
    on: 'Включено',
    off: 'Выключено',
    machineDefault: 'Как на вашем компьютере',
    range: 'от {min} до {max}',
    textUpTo: 'Текст, до {max} знаков',
    listUpTo: 'Список до {max}',
    limits: {
      MAX_INPUT: 'Ввод: до {value} знаков.',
      LIVE_INPUT: 'Результат при каждом изменении: до {value} знаков.',
      MAX_DEPTH: 'Вложенность: до {value} уровней.',
      MAX_TOKEN: 'Токен: до {value} знаков.',
      LIVE_CHARS: 'Результат при каждом изменении: до {value} знаков.',
      LIVE_INPUT_CHARS: 'Результат при каждом изменении: до {value} знаков.',
      LIVE_BYTES: 'Результат при каждом изменении: до {value} байт.',
      LIVE_ENTRIES: 'Результат при каждом изменении: список до {value} записей.',
      LIVE_TOTAL: 'Создаётся при каждом изменении: до {value} знаков всего.',
      MAX_INPUT_CHARS: 'Ввод: до {value} знаков.',
      MAX_INPUT_BYTES: 'Ввод: до {value} байт.',
      MAX_TEXT: 'Текст: до {value} знаков.',
      MAX_TEXT_INPUT: 'Ввод текста: до {value} знаков.',
      MAX_HEX_INPUT: 'Ввод Hex: до {value} знаков.',
      MAX_PARSE_INPUT: 'Разбираемый адрес: до {value} знаков.',
      MAX_DOCUMENT: 'Документ: до {value} знаков.',
      MAX_SCHEMA: 'Схема: до {value} знаков.',
      MAX_QUERY: 'Запрос: до {value} знаков.',
      MAX_PATTERN: 'Шаблон: до {value} знаков.',
      MAX_NAME: 'Имя: до {value} знаков.',
      MAX_FIELD: 'Блок, адрес или диапазон: до {value} знаков.',
      MAX_LIST_CHARS: 'Список: до {value} знаков.',
      MAX_HASH_CHARS: 'Проверяемый хеш: до {value} знаков.',
      MAX_RESULT: 'Результат замены: до {value} знаков.',
      MAX_COPY: 'Копия всех значений или всех путей: до {value} знаков.',
      MAX_VISIBLE: 'Видимый текст: первые {value} знаков.',
      MAX_FILE_BYTES: 'Файл: до {value} байт.',
      MAX_TEXT_BYTES: 'Текстовый файл: до {value} байт.',
      MAX_IMAGE_BYTES: 'Файл изображения: до {value} байт.',
      MAX_SVG_BYTES: 'Файл SVG: до {value} байт.',
      MAX_OUTPUT: 'Вывод: до {value} байт.',
      MAX_KEPT_INPUT: 'История: сохраняется ввод до {value} байт.',
      MAX_PASSWORD_BYTES: 'Пароль: до {value} байт.',
      MAX_SALT_BYTES: 'Соль: до {value} байт.',
      MAX_SECRET_BYTES: 'Секрет: до {value} байт.',
      MAX_SHOWN_BYTES: 'Байтов в строке показано: до {value}; копирование берёт все.',
      MAX_NESTING: 'Вложенность: до {value} уровней.',
      MAX_PREVIEW_PIXELS: 'Предпросмотр: изображение до {value} пикселей.',
      MAX_SOURCE_PIXELS: 'Исходное изображение: до {value} пикселей.',
      MAX_OUTPUT_PIXELS: 'Изображение результата: до {value} пикселей.',
      MAX_SIDE: 'Читаемое изображение: длинная сторона уменьшается до {value} пикселей.',
      MAX_PNG_SIDE: 'PNG: до {value} пикселей по стороне.',
      MAX_FILES: 'Файлов за раз: до {value}.',
      MAX_ZONES: 'Часовых поясов в списке: до {value}.',
      MAX_ROWS: 'Таблица: показано до {value} строк.',
      MAX_TABLE_ROWS: 'Таблица: показано до {value} строк.',
      MAX_PARAM_ROWS: 'Показано параметров запроса: до {value}.',
      MAX_COPY_ROWS: 'Копия всего разделения: до {value} подсетей.',
      MAX_NODES: 'Значений, выбранных на одном шаге запроса: до {value}.',
      MAX_REFERENCED: 'Схем по ссылке: до {value}.',
      MAX_VIOLATIONS: 'Найдено нарушений: до {value}.',
      MAX_ENUM: 'enum: до {value} разных значений.',
      MAX_KEYS: 'Ключей за раз: до {value}.',
      MAX_RSA_BITS: 'Ключ RSA: до {value} бит.',
      MAX_WORDS: 'Слов: до {value}.',
      MAX_SENTENCES: 'Предложений: до {value}.',
      MAX_PARAGRAPHS: 'Абзацев: до {value}.',
      MAX_DIGITS: 'Цифр в поле: до {value}.',
      MIN_RADIX: 'Наименьшее основание: {value}.',
      MAX_RADIX: 'Наибольшее основание: {value}.',
      WORD_LIST_SIZE: 'Список слов: {value} слов.',
      MAX_MATCHES: 'Найдено совпадений: до {value}.',
      MAX_ENTRIES: 'Список: до {value} записей.',
      MAX_COUNT: 'Идентификаторов за раз: до {value}.',
      MAX_CERTIFICATES: 'Сертификатов в одном вводе: до {value}.',
      MAX_BLOCKS: 'Блоков PEM, просматриваемых в одном тексте: до {value}.',
      TIMEOUT_MS: 'Время работы: до {value} мс.',
      LONG_TIMEOUT_MS: 'Время работы, если дать ему идти дольше: до {value} мс.',
      SETTLE_MS: 'Большой текст обрабатывается через {value} мс после последнего изменения.',
      'LIMITS.maxLines': 'Текст: до {value} строк.',
      'LIMITS.maxChars': 'Текст: до {value} знаков.',
      'LIMITS.liveLines': 'Результат при каждом изменении: до {value} строк.',
      'LIMITS.liveChars': 'Результат при каждом изменении: до {value} знаков.',
    },
    offline:
      'Инструмент работает без сети. Ничто из того, что вы вводите, вставляете или открываете, никуда не отправляется.',
    historyKeeps: 'С Pro история хранит: {records}',
    historyNever: 'Она никогда не хранит: {never}',
    newTab: 'Вставьте в поле новой вкладки: когда DevTab.Dev узнает текст, он откроет этот инструмент.',
    shortcut: 'Сочетание клавиш: {keys}.',
    checked: 'Проверено в DevTab.Dev {version}.',
    video: 'Видео: {title}, {seconds} с, без звука.',
    videoPending: 'Видео об этом инструменте ещё делается. Шаги ниже говорят, что оно покажет.',
    subtitles: 'Субтитры',
    play: 'Смотреть видео',
    shot: 'Картинка шага: {title}.',
    shotPending: 'Картинка этого шага ещё делается.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Навигационная цепочка',
      home: 'Главная',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Форматирование и проверка',
      encoding: 'Кодирование',
      converters: 'Конвертеры',
      security: 'Безопасность и криптография',
      text: 'Текст',
      web: 'Веб',
      'time-numbers': 'Время и числа',
      generators: 'Генераторы',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Категория: {category}',
    allTools: 'Все инструменты',
    /** /tools/: the tool pages by category. */
    index: {
      crumb: 'Инструменты',
      title: 'Инструменты разработчика по категориям',
      description:
        'Инструменты DevTab.Dev, расширения Chrome для разработчиков, по категориям: форматирование, кодирование, конвертеры, криптография, текст, веб, время.',
      heading: 'Инструменты',
      lead: 'Каждый инструмент, у которого есть своя страница, по категориям: что он делает, его настройки и пределы, прочитанные из его кода.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    // Working translation of the English, awaiting the owner.
    nav: 'Документация',
    label: 'Документация',
    menu: 'Страницы документации',
    previous: 'Назад',
    next: 'Далее',
    support: 'Поддержка',
    help: 'Помощь',
  },
  notFound: {
    title: 'Страница не найдена',
    description: 'По этому адресу страницы нет.',
    heading: 'Страница не найдена',
    message: 'По этому адресу страницы нет.',
    home: 'На главную',
    tools: 'Все инструменты',
  },
} satisfies Messages;
