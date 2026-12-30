import { wordmark } from '../wordmark.ts';

/**
 * English, the source catalogue: every other catalogue has exactly these
 * keys (`satisfies Messages`, checked again when the site builds). Every
 * string a visitor can see lives in a catalogue, never in markup.
 */
const en = {
  /** The language's own name, as the language switch shows it. */
  language: { name: 'English' },
  site: {
    name: wordmark,
    skipToContent: 'Skip to content',
    account: 'Account',
    github: 'Source code on GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'On this page',
    themeSystem: 'Theme: as the system’s. Switch to light',
    themeLight: 'Theme: light. Switch to dark',
    themeDark: 'Theme: dark. Switch to the system’s',
    languageSwitch: 'Language',
    /** The code font and size in the header (src/components/CodeFontSwitch.astro); `sizeValue`: {size} in CSS pixels. */
    codeFont: {
      label: 'Code font and size',
      font: 'Code font',
      size: 'Code size',
      sizeValue: '{size} px',
      smaller: 'Smaller code',
      larger: 'Larger code',
      reset: 'Reset to default',
    },
    /** A picture or clip that opens large, and its dialog (src/components/ZoomDialog.astro). */
    zoom: { open: 'Open full size', openClip: 'Open larger', close: 'Close', loading: 'Loading' },
    /** The store button that names the visitor's browser, the bands and the reminder (src/components/GetExtension.astro). */
    get: {
      addTo: 'Add to {browser}',
      forChrome: 'Get it for Chrome',
      notIn:
        'Not in {browser} yet. Works in Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera and Vivaldi on a computer.',
      phone: 'Send me the link',
      phoneNote:
        'DevTab.Dev is for the computer: Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera or Vivaldi.',
      copied: 'Link copied',
      edgeNote: 'From the Chrome Web Store: Edge asks once to allow extensions from other stores.',
      browserToo: 'DevTab.Dev works in {browser} too',
      /** To /firefox/, from the home page and the tool pages (src/components/FirefoxLink.astro). */
      firefoxLink: 'Using Firefox? How DevTab.Dev works there',
      close: 'Close',
      features: {
        title: '40+ tools, open in every new tab.',
        body: 'Free and complete, no account, and they work offline.',
      },
      review: {
        title: 'See what your agent changed, before you commit.',
        body: 'Free, no account. The companion app for macOS and Linux opens your projects.',
      },
      toolCard: { title: 'This tool in every new tab', body: 'Offline, with 40+ more tools. Free.' },
      /** The "?" on the tool pages' store card and its clip (src/components/tools/CardClip.astro). */
      clip: {
        open: 'What is DevTab.Dev? Watch a short clip',
        caption: 'Your shell, a review of what your agent changed, and 40+ tools, in every new tab.',
        label: 'DevTab.Dev at work, without sound: the terminal, a review of changes, the tools',
      },
      toolBand: {
        title: 'This tool, in every new tab.',
        body: 'The same tool and 40+ more, offline, in DevTab.Dev. Free, no account.',
      },
      toast: { title: 'Like what you see?', body: 'All the tools in every new tab, offline. Free, no account.' },
      toolToast: {
        title: 'Use this tool every day?',
        body: 'Have it in every new tab, offline, with 40+ more. Free, no account.',
      },
    },
  },
  /** One entry per page of `src/lib/pages.ts`: its title and description. */
  pages: {
    home: {
      title: 'Projects, git and a terminal in your browser',
      description:
        'A terminal, your git projects and 40+ offline developer tools in a browser tab. Terminal and projects need the free companion app.',
    },
    /**
     * The plans page, /pro/. The owner has not given its texts yet: these
     * are the specifications' words where they have any, otherwise the
     * shortest factual ones (docs/localisation.md, "Texts awaiting the owner"). The
     * plans' own texts come from the API.
     */
    pro: {
      title: 'Pro plans',
      description: 'The Pro plans and their prices.',
      heading: 'Pro plans',
      listLabel: 'Pro plans',
      perMonth: 'per month',
      perYear: 'per year',
      once: 'once',
      plusVat: '+ VAT',
      perMemberMonth: 'per member a month',
      perMemberYear: 'per member a year',
      fromMembers: '{price} each from {count} members',
      teamsHeading: 'For teams',
      teamsIntro: 'One subscription for the whole team. Invite members by e-mail; each connects their own browsers.',
      free: 'Free',
      freeNote: 'Free forever',
      choose: 'Choose {name}',
      soon: 'Soon',
      current: 'Your plan',
      switch: 'Switch to {name}',
      included: 'Included in your plan',
      notOpen: 'Purchases are not open yet.',
      trial: 'Try Pro free for {days} days. No card needed.',
      trialStart: 'Start the free trial',
      owned: 'You have Pro.',
      manage: 'Manage your licence',
      empty: 'No plans are offered yet.',
      unavailable: 'Couldn’t load the plans. Try again later.',
    },
    /**
     * The sign-in page, /sign-in/: awaiting the owner, like `pro`. Its
     * general strings serve the other pages of signing in too.
     */
    signIn: {
      title: 'Sign in',
      description: 'Sign in with your e-mail address.',
      heading: 'Sign in',
      intro: 'We’ll send you an e-mail with a sign-in link and a code.',
      emailLabel: 'E-mail address',
      send: 'Send the e-mail',
      sent: 'We sent a sign-in link and a code to {email}.',
      sentNote: 'Open the link in this browser, or enter the code here.',
      codeLabel: 'Code',
      verify: 'Sign in',
      otherAddress: 'Use another address',
      signedIn: 'You’re signed in as {email}.',
      signOut: 'Sign out',
      unavailable: 'Sign-in isn’t available right now.',
      or: 'or',
      google: 'Continue with Google',
      passwordLabel: 'Password',
      signInPassword: 'Sign in',
      forgot: 'Forgot your password?',
      noAccount: 'No account yet?',
      signUp: 'Create an account',
      passwordChanged: 'Your new password is saved.',
      errorEmail: 'Enter a valid e-mail address.',
      errorSend: 'Couldn’t send the e-mail. Try again later.',
      errorCode: 'This code is wrong or has expired.',
      errorLink: 'This link didn’t work. Enter the code from the e-mail instead.',
      errorRate: 'Too many attempts. Try again later.',
      errorCredentials: 'The e-mail address or the password is wrong.',
      errorUnconfirmed: 'Confirm your address first: open the link or enter the code from the e-mail we sent.',
      errorFailed: 'Couldn’t sign you in. Try again later.',
      errorGoogle: 'Couldn’t sign you in with Google. Try again, or use another way.',
      errorPasswordWeak: 'This password is too weak. Choose a longer one.',
      errorPasswordLong: 'This password is too long: use at most 72 characters.',
      errorPasswordMismatch: 'The two passwords don’t match.',
      errorInvite: 'This link has expired or was used already. Sign in with the address you paid with instead.',
    },
    /** /sign-up/: a new account with a password; awaiting the owner. */
    signUp: {
      title: 'Create an account',
      description: 'Create an account with your e-mail address and a password.',
      heading: 'Create an account',
      intro: 'We’ll send you an e-mail to confirm the address.',
      confirmLabel: 'Repeat the password',
      submit: 'Create the account',
      haveAccount: 'Already have an account?',
      signIn: 'Sign in',
      errorExists: 'There is already an account with this address. Sign in instead.',
    },
    /** /forgot-password/: a mail to set a new password; awaiting the owner. */
    forgotPassword: {
      title: 'Forgot your password',
      description: 'Get an e-mail to set a new password.',
      heading: 'Forgot your password',
      intro: 'We’ll send you an e-mail with a link and a code to set a new password.',
      sent: 'If there is an account with {email}, we sent it a link and a code.',
      verify: 'Continue',
      back: 'Back to sign-in',
      errorLink: 'This link didn’t work. Enter the code from the e-mail, or ask for a new one.',
    },
    /** /reset-password/: the new password, after the mail's link or code; awaiting the owner. */
    resetPassword: {
      title: 'Set a new password',
      description: 'Choose a new password for your account.',
      heading: 'Set a new password',
      intro: 'Choose a new password for {email}.',
      passwordLabel: 'New password',
      confirmLabel: 'Repeat the new password',
      submit: 'Save the password',
      expired: 'This page works only right after you open the link, or enter the code, of a password reset e-mail.',
      again: 'Ask for a new e-mail',
      errorSame: 'The new password must differ from the old one.',
      errorUpdate: 'Couldn’t save the password. Try again later.',
    },
    /** /pro/connect/: connecting the extension to the account; awaiting the owner. */
    connect: {
      title: 'Connect the extension',
      description: 'Connect the extension in this browser to your account.',
      heading: 'Connect the extension',
      working: 'Connecting the extension in this browser…',
      connected: 'Done: the extension in this browser now has your licence.',
      noExtension: 'The extension isn’t installed in this browser, or it’s a version that can’t connect.',
      noLicence: 'Your account has no active licence yet.',
      seats: 'Your licence is active in as many browsers as it allows. Disconnect one first.',
      inactive: 'Your licence isn’t active: the subscription ended or the key was blocked.',
      failed: 'Couldn’t connect the extension. Try again, or enter your licence key in the extension.',
      keyNote:
        'You can always enter your licence key in the extension instead.<!-- firefox --> In Firefox that is the way: this website cannot reach the extension there.<!-- /firefox -->',
      plans: 'See the plans',
    },
    /** /pro/checkout/: buying a plan, with or without an account; awaiting the owner. */
    checkout: {
      title: 'Checkout',
      description: 'Buy a plan, with or without an account.',
      heading: 'Checkout',
      membersLabel: 'Members',
      membersNote: 'At least {count}. You can change the number on the payment page, and later.',
      signedInAs: 'You’re buying as {email}: the licence goes to this account.',
      notYou: 'Not you?',
      pay: 'Continue to payment',
      guestNote:
        'No account needed: the payment page asks for your e-mail address, and the licence goes to the account of that address. If there is none yet, we’ll e-mail you a link to open it.',
      payGuest: 'Buy without an account',
      signInFirst: 'Sign in to buy: the licence goes to your account.',
      signInToBuy: 'Sign in to buy',
      continueHeading: 'On to the payment',
      continueNote: 'Taking you to the payment page…',
      continue: 'Continue to payment',
      notForSale: 'This plan can’t be bought now.',
      plans: 'See the plans',
      errorUnavailable: 'This plan can’t be bought now.',
      errorOwned: 'You have a paid plan already. Switch it instead of buying another one.',
      errorMembers: 'Choose from {min} to 1000 members.',
      errorSignedOut: 'You’re not signed in any more. Sign in again to buy.',
      errorGuestOff: 'Buying without an account isn’t available right now. Sign in to buy.',
      errorPayments: 'Couldn’t start the payment. Try again later.',
      modalLabel: 'Payment',
      modalClose: 'Close',
      modalLoading: 'Loading the payment form…',
    },
    /** /pro/trial/: the trial without a card; awaiting the owner. */
    trial: {
      title: 'Free trial',
      description: 'Try Pro free, without a card.',
      heading: 'Free trial',
      intro: 'Try Pro free for {days} days. No card needed, and nothing is charged when it ends.',
      signedInAs: 'You’re starting it as {email}. One trial per e-mail address.',
      start: 'Start the free trial',
      signInNote: 'Sign in to start it: the trial belongs to your account, one per e-mail address.',
      signIn: 'Sign in to start',
      off: 'No free trial is offered right now.',
      plans: 'See the plans',
      startedHeading: 'Your trial has started',
      startedNote: 'It runs until {date}.',
      keyLabel: 'Your licence key',
      keyNote: 'Copy it now: it is shown only once. Connecting from your account needs no key.',
      connect: 'Connect the extension',
      errorUsed: 'This e-mail address has had a free trial already.',
      errorNotEligible: 'The free trial is for those who haven’t bought a licence yet.',
      errorSignedOut: 'You’re not signed in any more. Sign in again to start the trial.',
      errorUnavailable: 'Couldn’t start the trial. Try again later.',
    },
    /** /pro/thanks/: the return from the payment page, and the invite's landing; awaiting the owner. */
    thanks: {
      title: 'Your purchase',
      description: 'How your purchase went.',
      heading: 'Your purchase',
      nothing:
        'There’s nothing to show here. Open this page in the browser you paid in, or sign in with the address you paid with.',
      open: 'Your payment is being confirmed. This takes a few seconds.',
      openGuest:
        'When it’s through, the licence goes to the account of the address you paid with. If there is none yet, we’ll e-mail you a link to open it.',
      reload: 'Reload the page',
      waiting: 'Waiting for the payment confirmation…',
      waitingSlow:
        'The confirmation is taking longer than usual. Reload the page in a minute; your licence key and the steps to connect the extension will be here.',
      handing: 'Turning on Pro in DevTab.Dev in this browser…',
      active: 'Pro is now active in DevTab.Dev.',
      hasLicence: 'DevTab.Dev in this browser already has a licence. To use this one, enter the key in the extension.',
      expired: 'This checkout expired before it was paid.',
      done: 'Thank you! Your licence is active.',
      keyLabel: 'Your licence key',
      keyNote: 'Copy it now: it is shown only once. You can enter it in the extension instead of connecting.',
      keyHint: 'Your licence key ends in {hint}.',
      connect: 'Connect the extension',
      connectNote:
        'Connect the extension in this browser to your account; then it needs no key.<!-- firefox --> In Firefox, enter the key in the extension instead.<!-- /firefox -->',
      setPassword: 'Set a password',
      passwordNote: 'Optional: to sign in with a password next time. You can always sign in by e-mail.',
      invited:
        'Check your mail: we sent the address you paid with a link to open your account. The licence is there, and so is connecting the extension.',
      existing: 'The licence is in your account. Sign in with the address you paid with to connect the extension.',
      signIn: 'Sign in',
      plans: 'See the plans',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Your licences',
      description: 'Your Pro licences and your subscription.',
      heading: 'Your licences',
      signedInAs: 'Signed in as {email}.',
      none: 'This account has no licences.',
      noneNote: 'Bought with another e-mail address? Sign out and sign in with that one.',
      plans: 'See the plans',
      listLabel: 'Licences',
      kindSubscription: 'Subscription',
      kindLifetime: 'Lifetime',
      kindTrial: 'Free trial',
      kindComplimentary: 'Complimentary',
      statusActive: 'Active',
      statusEnded: 'Ended',
      statusRevoked: 'Revoked',
      renews: 'Renews on {date}.',
      nextPlan: '{name} starts on {date}.',
      endsOn: 'Ends on {date}.',
      endedOn: 'Ended on {date}.',
      trialEnds: 'The trial ends on {date}.',
      noEnd: 'No end date.',
      lifetimeNote: 'Paid once: it does not renew, and there is no subscription to manage.',
      trialNote: 'A trial ends by itself: nothing to cancel, and nothing is charged.',
      complimentaryNote: 'Given without payment: there is no subscription to manage.',
      key: 'Licence key ending in {hint}',
      portal: 'Manage subscription',
      portalNote: 'Change the plan, cancel or resume, update the card and get invoices on the payment provider’s page.',
      checkNow: 'Changes reach the extension at its next check. To see them at once, press Check now in the extension.',
      continueHeading: 'On to your subscription',
      continueNote: 'Opening the payment provider’s page…',
      continue: 'Continue',
      errorNotFound: 'This licence is not in your account.',
      errorNoProvider: 'This licence has no subscription to manage.',
      errorSignedOut: 'You’re not signed in any more. Sign in again to manage your subscription.',
      errorUnavailable: 'Couldn’t open the payment provider’s page. Try again later.',
      errorLoad: 'Couldn’t load your licences. Try again later.',
      switchHeading: 'Switch to {name}',
      switchNow:
        'You pay the price of {name} today, less the unused part of your current plan. The next page shows the amount before you confirm.',
      switchLater:
        '{name} starts on {date}, when the time you’ve paid for is over. Nothing is charged today, and nothing is refunded.',
      switchLaterNoDate:
        '{name} starts when the time you’ve paid for is over. Nothing is charged today, and nothing is refunded.',
      switchLifetime:
        'You pay the price of {name} once, less the unused part of your current plan. Your subscription then cancels by itself, with no further charges.',
      switchSame: '{name} is the plan you have.',
      switchNothing: 'You have {name}: there is nothing to switch.',
      errorNotSubscription: 'This licence has no active subscription to switch.',
    },
    /**
     * After the extension is removed, /uninstalled/: the page the browser opens
     * then (the extension's `runtime.setUninstallURL`, nothing in the
     * address). A short thanks, where to report a problem, the way back to
     * the store. No form; not indexed. Working text.
     */
    uninstalled: {
      title: 'DevTab.Dev was removed',
      description: 'DevTab.Dev was removed from your browser. Report what did not work, or add it back from the store.',
      heading: 'DevTab.Dev was removed',
      thanks: 'Thank you for trying it.',
      problem: 'Something did not work? {link}.',
      problemLink: 'Report a problem on GitHub',
      back: 'Changed your mind? <!-- until-firefox -->{link}<!-- /until-firefox --><!-- firefox -->Add DevTab.Dev back from the {link}, {edge} or {firefox}<!-- /firefox -->.',
      backLink:
        '<!-- until-firefox -->Add DevTab.Dev back from the Chrome Web Store<!-- /until-firefox --><!-- firefox -->Chrome Web Store<!-- /firefox -->',
      /** Firefox's store by its name, in place of `{firefox}`. */
      backEdge: 'Microsoft Edge Add-ons',
      backFirefox: 'Firefox Add-ons',
      companion: 'Installed the companion app too? It stays on your computer: {link}.',
      companionLink: 'how to remove it',
      /**
       * The form after removal (src/components/UninstallFeedback.astro), shown when the deployment has a Turnstile
       * site key: each question and answer by its id in config/uninstall-feedback.json, whose English words the
       * English ones equal (tests/uninstall-feedback.test.ts). Draft texts, awaiting the owner.
       */
      form: {
        heading: 'Tell us why you removed it',
        intro:
          'Every question is optional: answer at least one, or write a comment. It helps us fix what did not work.',
        several: 'Choose any that apply.',
        notChosen: 'Not chosen',
        questions: {
          reasons: {
            question: 'Why did you remove DevTab.Dev?',
            answers: {
              not_working: 'It did not work',
              companion: 'Setting up the companion app was too hard',
              terminal: 'The terminal did not work for me',
              projects: 'Projects did not work for me',
              missing_feature: 'A feature I need is missing',
              other_tool: 'I use another tool',
              not_needed: 'I do not need it any more',
              other: 'Something else',
            },
          },
          stage: {
            question: 'Where did it stop working for you?',
            answers: {
              install: 'Installing the extension',
              start_page: 'The new tab page',
              tools: 'The tools',
              companion: 'Installing or connecting the companion app',
              projects: 'Opening my projects',
              terminal: 'The terminal',
              pro: 'Buying or activating Pro',
              none: 'It did not stop working',
            },
          },
          usage: {
            question: 'How long did you use it?',
            answers: {
              under_day: 'Less than a day',
              days: 'A few days',
              weeks: 'A few weeks',
              months: 'Months',
            },
          },
          comeback: {
            question: 'What would bring you back?',
            answers: {
              easier_setup: 'An easier setup',
              fixes: 'A fix for what did not work',
              missing_feature: 'The feature I am missing',
              lower_price: 'A lower price for Pro',
              better_docs: 'Clearer documentation',
              nothing: 'Nothing, I am done with it',
            },
          },
        },
        comment: 'Anything else you want to tell us?',
        commentNote: 'Up to {max} characters.',
        email: 'E-mail address (only if you want a reply)',
        emailNote: 'Only to answer you: it joins no mailing list.',
        privacy:
          'Your answers, the page’s language, the extension’s version<!-- until-firefox -->, <!-- /until-firefox --><!-- firefox --> and <!-- /firefox -->your operating system<!-- firefox --> (not from Firefox)<!-- /firefox -->, your browser and your IP address go by e-mail to the people who make DevTab.Dev, and Cloudflare Turnstile checks that you are not a bot. {link}.',
        privacyLink: 'Privacy policy',
        noScript:
          'Sending this form needs JavaScript, which is off in this browser: it checks that you are not a bot. You can still report a problem on GitHub.',
        send: 'Send',
        sending: 'Sending…',
        sent: 'Thank you: your answers were sent.',
        errorNoAnswer: 'Answer at least one question or write a comment.',
        errorWait: 'Wait until the check that you are not a bot is done, then send again.',
        errorWidget:
          'The check that you are not a bot did not load, so the form cannot be sent. You can still report a problem on GitHub.',
        errorInvalid: 'Something in the form is not right: check the e-mail address.',
        errorVerification: 'The check that you are not a bot did not pass. Try again.',
        errorRate: 'Too many attempts. Wait a minute and try again.',
        errorUnavailable: 'Sending is not available right now. Try again later.',
        errorMail: 'Your answers could not be sent right now. Try again in a few minutes.',
        errorNetwork: 'The server could not be reached. Check your connection and try again.',
      },
    },
    /**
     * The terms of use, /terms/: working text after the owner's other
     * product's terms, fitted to this product's facts (plans from the API,
     * the trial without a card, licences, Stripe); awaiting the owner, the
     * refunds above all (an open decision). `{operator}`, `{email}` and
     * `{site}` are the deployment's (src/lib/operator.ts).
     */
    terms: {
      title: 'Terms of use',
      description:
        'The terms for using the DevTab.Dev extension, its companion app and this website: plans, trial, licences, cancelling, refunds and liability.',
      heading: 'Terms of use',
      updated: 'Last updated: 30 December 2026',
      intro:
        'Welcome to DevTab.Dev, provided by {operator}. By installing or using the DevTab.Dev <!-- until-firefox -->Chrome <!-- /until-firefox -->extension<!-- firefox --> for Chrome, Edge or Firefox<!-- /firefox -->, its companion app or this website, you agree to these terms. If you do not agree, please do not use them.',
      sections: [
        {
          heading: 'What DevTab.Dev is',
          paragraphs: [
            'DevTab.Dev is <!-- until-firefox -->a Chrome extension<!-- /until-firefox --><!-- firefox -->an extension for Chrome, Edge and Firefox<!-- /firefox --> with:',
          ],
          items: [
            'developer tools in the new tab page that work offline, in your browser;',
            'an optional companion app on your computer that gives the extension your local repositories (files, changes, commits) and a terminal;',
            'Pro, a paid plan that adds memory to the tools (their history, saved options) and more; the plans page lists it all.',
          ],
        },
        {
          heading: 'Plans and prices',
          paragraphs: [
            'Every tool is free and works in full, without an account. Pro is a subscription paid monthly or annually, or Lifetime: paid once, with no renewal and no end date. Where team plans are offered, they are paid per member.',
            'Prices on the plans page are without VAT. The checkout adds the VAT that applies to you and shows the total before you pay.',
            'You can change your plan in your account. A change from monthly to annual, or to Lifetime, takes effect at once: you pay the new price less the unused part of the period you have paid for, and Lifetime ends the subscription. A change from annual to monthly takes effect when the paid year is over, with no refund.',
          ],
          items: [],
        },
        {
          heading: 'Free trial',
          paragraphs: [
            'We may offer a free trial of Pro, without a card, for the number of days the plans page shows. A trial is one per e-mail address and needs an account; it is not offered after a purchase. It ends by itself, and nothing is charged.',
          ],
          items: [],
        },
        {
          heading: 'Your account',
          paragraphs: [
            'The extension needs no account. The free trial and managing Pro need one on this website. Where it is offered, you can buy without signing in: the licence goes to the account of the e-mail address you pay with, and if there is none, we open one and e-mail you a link to it.',
            'Keep your sign-in details to yourself: you are responsible for what is done with your account. We may suspend or close an account that breaks these terms.',
          ],
          items: [],
        },
        {
          heading: 'Licence keys',
          paragraphs: [
            'A purchase gives you a licence key that turns on Pro in the extension. A licence works in a limited number of browsers at a time; deactivating Pro in one of them in the extension frees its place.',
            'Do not publish or resell your key. We may revoke a key that is shared publicly, and a licence ends when its payment is refunded or disputed.',
          ],
          items: [],
        },
        {
          heading: 'Acceptable use',
          paragraphs: ['You agree not to:'],
          items: [
            'get around the licence check that turns on Pro, or help others to;',
            'use DevTab.Dev for anything illegal, harmful or misleading;',
            'interfere with our servers or other people’s use of them, or overload them.',
          ],
        },
        {
          heading: 'Payments',
          paragraphs: [
            'Pro is sold through Link, a service of Stripe, as the checkout shows before you pay. Link’s terms apply to the sale, the receipts and payment support, and your bank statement may name Link. We never see or store your card details.',
          ],
          items: [],
        },
        {
          heading: 'Renewal and cancelling',
          paragraphs: [
            'A subscription renews at the end of each period until you cancel it. You can cancel at any time from your account; Pro stays on until the end of the period you paid for. Lifetime does not renew: there is nothing to cancel.',
            'When Pro ends, nothing you saved in the extension is deleted.',
          ],
          items: [],
        },
        {
          heading: 'Refunds',
          paragraphs: [
            'If you are a consumer in the EU, the law may give you 14 days to withdraw from a purchase; these terms do not take that right away, and you are not asked to give it up at checkout. Beyond that, a period that has started is not refunded.',
            'If Pro does not work as described, write to us at {email} and we will put it right or refund you. You can also ask Link, which sold it, about a payment; in some cases Link refunds one itself.',
          ],
          items: [],
        },
        {
          heading: 'The source code and the name',
          paragraphs: [
            'The extension’s source code is published under the Fair Core License (FCL-1.0-ALv2). These terms do not narrow the rights that licence gives for the code. The name DevTab.Dev and its icons are not licensed: a build of your own goes under a name of your own.',
          ],
          items: [],
        },
        {
          heading: 'Your content',
          paragraphs: [
            'What you type, paste or open in the tools, and your repositories, stay yours and on your computer. We do not receive them; the privacy policy says what we do receive.',
          ],
          items: [],
        },
        {
          heading: 'No warranty, and our liability',
          paragraphs: [
            'The tools and the review run on your computer; check their results before you rely on them. DevTab.Dev is provided as it is, without warranties beyond those the law requires.',
            'To the extent the law allows, we are not liable for lost data, profits or business, or for indirect damage, and our total liability is limited to what you paid us in the last 12 months. This does not limit liability for intent, gross negligence, injury to life, body or health, or where the law does not allow a limit.',
          ],
          items: [],
        },
        {
          heading: 'Ending',
          paragraphs: [
            'You may stop using DevTab.Dev at any time. We may suspend or end your access if you break these terms.',
          ],
          items: [],
        },
        {
          heading: 'Changes to these terms',
          paragraphs: [
            'We may change these terms; the date at the top says when they last changed. We will tell you by e-mail of a change that affects a paid subscription before it applies.',
          ],
          items: [],
        },
        {
          heading: 'Law',
          paragraphs: [
            'These terms are governed by the laws of Germany, without its rules on conflicts of laws. If you are a consumer in the EU, you also keep the protection of the mandatory laws of your country.',
            'These terms are written in English; the translations are for your convenience, and the English text prevails.',
          ],
          items: [],
        },
        {
          heading: 'Contact',
          paragraphs: ['Questions about these terms: {email}, or {site}.'],
          items: [],
        },
      ],
    },
    /**
     * The privacy policy, /privacy/: working text from the facts the
     * specifications record (pro-plans-and-payment.md §7.4,
     * pro-entitlement-implementation.md §7.5, backend.md §8.6) after the
     * owner's other product's policy; awaiting the owner.
     */
    privacy: {
      title: 'Privacy policy',
      description:
        'What the DevTab.Dev extension, its companion app and this website collect, why, where it is kept and for how long, and how to use your rights.',
      heading: 'Privacy policy',
      updated: 'Last updated: 30 December 2026',
      intro:
        'DevTab.Dev is built to keep your work on your computer. This policy explains what the extension, its companion app and this website do with data, and what little we receive.',
      sections: [
        {
          heading: 'Who is responsible',
          paragraphs: [
            'The controller of your personal data is {operator}. Write to {email} about anything in this policy.',
          ],
          items: [],
        },
        {
          heading: 'The extension',
          paragraphs: [
            'The tools run in your browser and never send what you type, paste or open in them. Your settings, and the tools’ history while you keep it on, are stored in the extension’s storage on your device; secrets in the history are stored only encrypted with your master password. You can delete them at any time in the extension.',
            'The extension asks for no access to the sites you visit, injects nothing into web pages, and contains no analytics, advertising or tracking code. All its code is packaged with it; it loads no code from the internet.',
            'Pro plans. In the free version the extension downloads the list of Pro plans from our server only when you press See plans or Try again; with Pro it also refreshes the list when you open Settings and the list is older than a day. The request names at most the language the extension is shown in, and nothing else about you or what you do in the tools; your browser adds only what it adds to any request (your IP address and the browser’s name and version).',
            'Pro licence. When you activate Pro, the extension sends the licence key you entered and a random number it creates for this installation to our licence server, to confirm the purchase.<!-- firefox --> Firefox asks you before the extension may send them.<!-- /firefox --> After that, about once a week while you use the extension, it sends only the licence number, that installation number and a random secret issued for it; the answer says whether Pro is still on, or, when a licence has ended, gives the one that replaced it in your account. It also downloads the public keys it checks these answers with. It never sends anything you type, paste or open in the tools, your settings or your history. Deactivating Pro in Settings removes the licence from this browser and frees the installation on the server.',
            'Connecting from this website. Only pages of this website can talk to the extension<!-- firefox -->, and not in Firefox: there you enter the licence key in the extension yourself. In the other browsers, when<!-- /firefox --><!-- until-firefox -->. When<!-- /until-firefox --> you are signed in and connect Pro from here, the page asks the extension for its installation number and whether Pro is on, and hands it the activation it made for your account; after a purchase without an account, it hands over the licence key it has just shown you.',
            'Scratches. Scratch files are kept in the extension’s storage on your device. With the companion connected they are also kept as files in its folder on your computer, unless you turn that off in Settings. If you turn on Chrome sync for them there, Chrome copies them through your Google account to your other computers; that copy is between you and Google, and we do not receive it. In Microsoft Edge it is Edge’s own sync that copies them, through your Microsoft account; that copy is between you and Microsoft.<!-- firefox --> In Firefox it is Firefox Sync that copies them, through your Mozilla account; that copy is between you and Mozilla.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'What the extension’s permissions are for',
          paragraphs: [
            'Each permission is used only for the feature named here. The optional ones are asked for only when you switch that feature on, and can be removed again; what they read is never sent to us or to anyone else.',
          ],
          items: [
            'storage: keeps your settings and your work in the extension on your device; with the browser’s own sync (Chrome sync, Edge sync<!-- firefox -->, Firefox Sync<!-- /firefox -->) only the scratches, and only if you turn that on;',
            'search: sends a search you type in the new tab to the search engine you chose in <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->your browser<!-- /firefox -->;',
            'topSites and favicon (optional): the Most visited tiles and the sites’ icons<!-- firefox -->; Firefox has no favicon permission, and the tiles show letters there<!-- /firefox -->;',
            'history (optional): the Recently opened tiles; the extension never changes your history;',
            'sessions and tabs (optional): the Recently closed tiles, from this device only;',
            'tabs (optional) also shows your open tabs’ titles and addresses when you make a project from them, after you press the button that lists them; only the ones you choose are kept, on your device;',
            'tabGroups (optional): keeps each project’s tabs in a tab group of its name and colour, and makes a project from a group; for this the extension reads the groups’ names and colours;',
            'activeTab (optional): saves the tab you are on to a project; the extension reads the address and title of only the tab on which you pressed its toolbar button, and keeps them only if you choose or create a project;',
            'nativeMessaging (optional): talking to the companion app on your computer, for your projects and the terminal; asked for when you connect it;',
            '<!-- firefox -->access to devtab.dev (optional, in Firefox): sending your licence to our licence server when you turn Pro on;<!-- /firefox -->',
            'replacing the new tab page: the extension shows its start page in every new tab.',
          ],
        },
        {
          heading: 'Chrome Web Store: Limited Use<!-- firefox -->. Firefox Add-ons: data collection<!-- /firefox -->',
          paragraphs: [
            'The use of information received from the extension’s permissions adheres to the Chrome Web Store User Data Policy, including its Limited Use requirements. We use such information only to provide the features described above; we do not sell it, transfer it to others except as needed for those features, for security or as the law requires, use it for advertising, or use it to determine creditworthiness or for lending. No person reads it.',
            '<!-- firefox -->The version for Firefox declares to Mozilla that it requires no data about you. The one kind it may send is what Mozilla calls authentication information: your Pro licence, and only if you turn Pro on and allow it when Firefox asks.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'The companion app',
          paragraphs: [
            'The companion app runs on your computer and talks only to the extension, through <!-- until-firefox -->Chrome’s<!-- /until-firefox --><!-- firefox -->the browser’s<!-- /firefox --> native messaging. It sends us nothing about you or your projects: when you push or fetch, your own git talks to your remote, as git always does.',
            'Once a day the companion asks releases.giglabo.com, or GitHub if that does not answer, whether a newer version of the companion exists, and downloads it when there is one. The request carries no information about you, your projects or your computer — no version, system, install number, cookie or token; those services see your computer’s IP address and when it asks. You can turn this off with devtab update mode off. Versions before 0.2.0 do not ask.',
            'It opens only the repositories you add and the files you open with it yourself, and changes files only where you allow writing. The local history of your files and the copies it makes before a change stay in its folder on your computer.',
            'The terminal is off until you allow it. Then the extension can open shells on your computer: it passes on what you type in the terminal and shows what the programs print. The companion keeps the recent output of each session in memory so that a closed tab can show it again. None of it is sent to us.',
          ],
          items: [],
        },
        {
          heading: 'Your account on this website',
          paragraphs: [
            'You need an account only for Pro: for the free trial and to manage a purchase. If you buy without signing in, we open one for the e-mail address you pay with. For it we keep:',
          ],
          items: [
            'your e-mail address and how you sign in; with Google, the name and address Google passes on;',
            'when the account was created and last signed in to;',
            'your sign-in sessions, with the IP address and browser they came from, and a log of sign-in events, kept by our sign-in service.',
          ],
        },
        {
          heading: 'Purchases',
          paragraphs: [
            'Pro is sold through Link, a service of Stripe, which takes the payments. Your card details, billing address and country stay with Stripe, never with us. We send Stripe only a random number for the checkout, the price you chose, the language of the checkout, the addresses to return you to our website and, if you are signed in, the e-mail address of your account. You enter anything else at Stripe yourself.',
            'From Stripe we keep the customer number that links your account to your payments, so that you can manage the subscription, and the payment events, which carry your e-mail address, for 90 days.',
          ],
          items: [],
        },
        {
          heading: 'Licences',
          paragraphs: [
            'For each licence we keep its number and whose it is, the random numbers of the installations activated with it, and when each was activated and last checked. We keep nothing about how you use the tools. Licence keys are stored only as hashes. Our licence server does not store IP addresses; it holds them in memory for a few minutes to limit how often one address can call it.',
            'For a free trial we also keep a hash of the e-mail address, from which the address cannot be read, so that each address gets one trial. It stays when the account is deleted.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            'We send e-mails you need: to sign in or set a password, after a purchase, and about your subscription or trial. They go through our mail service.',
          ],
          items: [],
        },
        {
          heading: 'Feedback after removing the extension',
          paragraphs: [
            'When you remove the extension, <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->the browser<!-- /firefox --> opens a page of this website. Its address carries the extension’s version number and your operating system (macOS, Windows, Linux or ChromeOS), and nothing else about you or your installation.<!-- firefox --> From Firefox it carries neither, so the form on that page does not send them.<!-- /firefox -->',
            'On that page you may answer a few questions about why you removed it; every one is optional. If you send the form, your answers, your comment, the e-mail address you may leave, the page’s language, the extension’s version, your operating system, your browser’s name and version, your IP address and the time go by e-mail, through our mail service, to the people who make DevTab.Dev. We use them only to learn what did not work and, if you left an address, to answer you; the address is added to no mailing list.',
            'Before the form is sent, Cloudflare Turnstile checks that you are not a bot. It runs in a frame of Cloudflare on that page, and our server confirms its answer with Cloudflare, passing on your IP address.',
            'We do not keep the answers in our database: they exist only as the e-mails the team receives. Our server’s log keeps only a number for the request and how many e-mails were sent. No period is set yet for keeping those e-mails; to have yours deleted, write to {email}.',
          ],
          items: [],
        },
        {
          heading: 'Analytics and cookies',
          paragraphs: [
            'This website may use Google Analytics 4, which may be loaded through Google Tag Manager, to count visits. Until you allow analytics, it receives only cookieless pings, without an identifier. Visitors in the EU are asked first; to know whether you are, the website asks our own server, which answers only yes or no. The cookie policy lists every cookie and stored value, and there you can change your choice.',
            'Our own count of visits. Without cookies, this website also counts on its own server how its pages are used: which version of the home page was shown, how far a page was read, which of its parts were reached, whether the film was started, and which button to <!-- until-firefox -->the Chrome Web Store<!-- /until-firefox --><!-- firefox -->an extension store<!-- /firefox --> was pressed. Each such event names only that, the page and its language, the website that linked to it (its name, not the address), the campaign named in the link, the country and whether the device is a phone, a tablet or a computer. Only the view of the page that opens after you remove the extension also names your operating system, from that page’s address<!-- firefox -->, and not when you come from Firefox<!-- /firefox -->. An event carries no IP address, cookie or identifier, and cannot be linked to you or to your other visits. These events are kept in our server’s logs for 30 days. To show you the same version of the home page on every visit, your browser keeps which one it was (devtab-hero, in local storage); the campaign of the link you came by is kept until you close the tab (devtab-visit, in session storage).',
            'Scratches on this website. The scratches page keeps the scratch files you write there in your browser’s storage for this website, on your device; they are never sent to us or to anyone else. That page loads no analytics and no script of another website. Delete them on that page, or by clearing this website’s data in your browser.',
          ],
          items: [],
        },
        {
          heading: 'Why we may use your data',
          paragraphs: ['Under the GDPR we rely on:'],
          items: [
            'performing our contract with you: your account, purchases, licences and the e-mails they need;',
            'your consent: analytics, which you can withdraw at any time;',
            'our legitimate interests: keeping the services secure, limiting abuse, and counting without identifiers how this website is used;',
            'legal obligations: keeping records of purchases for as long as tax law requires.',
          ],
        },
        {
          heading: 'Who else processes it',
          paragraphs: ['We use these services, each only for its part:'],
          items: [
            'Supabase: our database and sign-in;',
            'Google: signing in with Google if you choose it, and Google Analytics and Google Tag Manager if you allow them;',
            'Stripe (and Link, where Stripe sells the subscription): payments;',
            'Cloudflare: the check that you are not a bot (Turnstile) on the form after removing the extension;',
            'our hosting provider, our mail service, and encrypted backups.',
          ],
        },
        {
          heading: 'How long we keep it',
          paragraphs: [
            'Your account and licences, for as long as you keep the account; payment events, 90 days; records of purchases, for as long as the law requires; the e-mails of the feedback after removing the extension, no period set yet. What the extension and the companion app store stays on your computer until you delete it.',
          ],
          items: [],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            'You may ask us for a copy of your data, to correct or delete it, to restrict or object to its use, and to receive it in a portable form; you may withdraw a consent at any time. To delete your account and its data, write to {email} from the address of the account: we delete it within 30 days, except the records of purchases the law requires us to keep and the hash a free trial leaves. You can delete what the extension and the companion app store on your computer yourself, in their settings or by removing them. You may also complain to a data protection authority.',
          ],
          items: [],
        },
        {
          heading: 'Security',
          paragraphs: [
            'Everything we exchange travels over HTTPS. We collect as little as we can, sell nothing, and share data with no advertiser or data broker.',
          ],
          items: [],
        },
        {
          heading: 'Children',
          paragraphs: [
            'DevTab.Dev is a tool for software developers and is not directed to children under 16. We do not knowingly collect their data; if you believe a child has given us data, write to {email} and we will delete it.',
          ],
          items: [],
        },
        {
          heading: 'Changes to this policy',
          paragraphs: [
            'We may update this policy; the date at the top says when it last changed. This policy is written in English; the translations are for your convenience, and the English text prevails.',
          ],
          items: [],
        },
      ],
    },
    /**
     * The cookie policy, /cookies/: working text after the design
     * gallery's own policy, fitted to what this site stores; awaiting the
     * owner. The rows of `items` are shown as the build has them: `ga` only
     * when analytics is on.
     */
    cookies: {
      title: 'Cookie policy',
      description: 'Which cookies and stored data this site uses, and how to choose.',
      heading: 'Cookie policy',
      updated: 'Last updated: December 2026',
      intro:
        'This page explains which cookies and similar stored data this site uses, why, and how you can choose what to allow.',
      whatTitle: 'What are cookies?',
      whatText:
        'Cookies are small files a website keeps in your browser. This site also keeps a few values in your browser’s local storage, which works the same way for you, so this page counts them too.',
      categoriesTitle: 'The categories',
      categories: {
        essential:
          'Needed for the site to work: signing in, buying, and remembering the choices you make here, such as your theme and this consent. They cannot be switched off and are set only when you use what needs them.',
        analytics:
          'Let us count visits and see which pages are read, so that we can improve the site. We use Google Analytics 4, which may be loaded through Google Tag Manager. Until you allow them, it receives only cookieless pings, without an identifier.',
        marketing: 'Would let partners show you relevant advertising. This site shows none and sets none of them now.',
        personalization: 'Would let the site remember more of your preferences. This site sets none of them now.',
      },
      listTitle: 'What we store',
      tableName: 'Name',
      tablePurpose: 'Purpose',
      tableDuration: 'Duration',
      tableCategory: 'Category',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Your choice on this page or in the banner (local storage)',
          duration: 'Until you clear it',
          category: 'Essential',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'The theme you chose in the header (local storage)',
          duration: 'Until you clear it',
          category: 'Essential',
        },
        codeFont: {
          name: 'devtab-code-font',
          purpose: 'The code font and size you chose in the header (local storage)',
          duration: 'Until you clear it',
          category: 'Essential',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Keeps you signed in to your account',
          duration: 'Until you sign out',
          category: 'Essential',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose: 'Finishes signing in or setting a new password from the e-mail we sent',
          duration: '1 hour',
          category: 'Essential',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Shows your licence key after buying without an account',
          duration: '1 day',
          category: 'Essential',
        },
        hero: {
          name: 'devtab-hero, devtab-visit',
          purpose:
            'Which version of the home page you are shown, so that it stays the same (local storage), and the campaign of the link you came by (session storage); no identifier, never a cookie',
          duration: 'Until you clear it; devtab-visit until you close the tab',
          category: 'Analytics',
        },
        scratches: {
          name: 'devtab-scratches',
          purpose: 'The scratches you keep on the scratches page (IndexedDB); never sent anywhere',
          duration: 'Until you delete them',
          category: 'Essential',
        },
        turnstile: {
          name: 'Cloudflare Turnstile',
          purpose:
            'Checks that you are not a bot before the form after removing the extension is sent; it runs in a frame of challenges.cloudflare.com, and this site sets no cookie for it. What Cloudflare keeps in that frame is covered by Cloudflare’s privacy policy',
          duration: 'Set by Cloudflare',
          category: 'Essential',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (also through Google Tag Manager): tells visits apart, only when you allow analytics',
          duration: '2 years',
          category: 'Analytics',
        },
      },
      manageTitle: 'Your choice',
      manageText:
        'Change what you allow at any time here. You can also delete cookies and stored data in your browser’s settings.',
      manageNone: 'This site uses no analytics and no advertising: there is nothing to choose.',
      manageNoScript: 'Choosing needs JavaScript, which is off in this browser.',
      contactTitle: 'Questions',
      contactText: 'If you have a question about cookies on this site, write to us.',
    },
    /**
     * The scratches page, /scratches/ (src/pages/[...locale]/scratches/index.astro; docs/pages.md, "Scratches"): the
     * extension's scratches in the page, kept in this browser only. `size`: {size} megabytes, one decimal; `facts`:
     * {count} scratches, {chars} characters, {languages} the editor's languages (their own names). The scratches' own
     * words are the extension's, in the page's language.
     */
    scratches: {
      title: 'Scratchpad for code and notes in your browser',
      description:
        'Quick scratch files for code and notes, kept in your browser: syntax highlighting, saved as you type, download as a file. Nothing is sent, no account.',
      nav: 'Scratches',
      heading: 'Scratches',
      lead: 'Scratch files for code and notes, right in this page: the same scratches as in the DevTab.Dev extension, with its editor. Make one in a language, type, and it is saved as you go.',
      privacyTitle: 'They stay in this browser.',
      privacy:
        'Your scratches are kept in this browser’s storage for this site, on your device. They are never sent to us or to anyone else, and this page loads no analytics and no script of another site. Clearing this site’s data in your browser deletes them: download a scratch to keep a copy.',
      boxHeading: 'Your scratches',
      open: 'Open scratches',
      size: 'Opening a scratch downloads the editor once: {size} MB. Your browser keeps it for your next visit.',
      loading: 'Loading the scratches…',
      failed: 'The scratches did not load. The extension has the same scratches.',
      unsupported:
        'This browser cannot run the editor: it needs WebAssembly and WebGL 2. The extension has the same scratches.',
      noScript: 'Scratches need JavaScript, which is off in this browser.',
      howTitle: 'How it works',
      how: [
        'New scratch asks for a language; the scratch opens at once, named after it.',
        'It saves itself a moment after you stop typing, when you leave it, and on ⌘S or Ctrl+S.',
        'From its bar, rename it, change its language, download it as a file, or delete it.',
        'Open this page in a second tab, and it follows the changes you make in the first.',
      ],
      factsTitle: 'What a scratch can hold',
      facts:
        'Up to {count} scratches, each up to {chars} characters. Syntax highlighting for {languages}; anything else is plain text.',
      extensionTitle: 'In the extension',
      extension:
        'The extension has the same scratches in every new tab, offline. With its companion app they are also kept as files on your computer, and the browser’s own sync (Chrome sync, Edge sync<!-- firefox -->, Firefox Sync<!-- /firefox -->) can carry them to your other computers. The scratches of this page and the extension’s are kept apart for now.',
      licences: 'Third-party licences of the editor’s code',
    },
    /**
     * The page about Firefox, /firefox/ (docs/pages.md, "Firefox"): built, listed and linked only once Firefox Add-ons
     * has the extension (src/lib/store.ts). Draft texts, awaiting the owner; its facts are the extension's build for
     * Firefox and the companion's. The browser's name stands for compatibility only, as Mozilla's trademark policy
     * allows: no logo, no word of Mozilla's approval.
     */
    firefox: {
      title: 'Firefox new tab page with a terminal and git',
      description:
        'DevTab.Dev for Firefox: a terminal, your git projects and 40+ offline developer tools in every new tab. How to set it up, and what differs from Chrome.',
      nav: 'DevTab.Dev for Firefox',
      heading: 'A new tab page for Firefox with a terminal, git and 40+ tools',
      lead: 'DevTab.Dev turns the new tab in Firefox into a workspace for developers: your own shell, the changes in your git projects, and tools that work offline. It has the same features as in Chrome, but for the few differences below.',
      button: 'Add to Firefox',
      needs: 'Free. Firefox 153 or later on macOS, Linux or Windows.',
      setUpTitle: 'Set it up',
      setUp: [
        {
          title: 'Add the extension',
          body: 'Add it from Firefox Add-ons and open a new tab. Firefox asks once whether to keep the new tab page: keep it. The tools work at once.',
        },
        {
          title: 'Install the companion for the terminal and projects',
          body: 'It is a free program for macOS and Linux, and a preview for Windows. Start Firefox once before you install it. For Firefox it must be version 0.3.0 or later: if you have an older one, update it and run devtab init.',
          link: 'Install the companion',
        },
        {
          title: 'Connect it',
          body: 'Open Projects and press Connect the companion. Firefox asks once whether DevTab.Dev may talk to it. If you use DevTab.Dev in another browser too, choose whether Firefox has its own projects or the same ones.',
          link: 'Getting started',
        },
      ],
      haveTitle: 'What you get in Firefox',
      have: {
        terminal: {
          title: 'A terminal',
          body: 'Your own shell in a Firefox tab: run git, npm or ssh, and click a path in the output to open the file.',
          link: 'How the terminal works',
        },
        projects: {
          title: 'Your git projects',
          body: 'Open a repository from your computer: read the diff, commit the parts you want, and look through branches, the log and blame.',
          link: 'How projects work',
        },
        compare: {
          title: 'Two texts side by side',
          body: 'Compare two files or two texts in a real editor, with syntax highlighting, and edit either side.',
          link: 'Try the comparison here',
        },
        tools: {
          title: '40+ tools, offline',
          body: 'They run inside Firefox, so what you paste stays on your computer. Among them:',
          link: 'All the tools',
        },
      },
      differsTitle: 'What is different from Chrome',
      differs: [
        'Pro turns on with your licence key. This website cannot talk to an extension in Firefox, so connecting with your account is not offered there. Firefox asks you before the key goes to our server.',
        'Scratch files can travel to your other computers with Firefox Sync, if you turn that on: it takes a Mozilla account that syncs add-ons.',
        'DevTab.Dev does not run in private windows.',
        'When you paste from a menu or a button, Firefox shows its own Paste button first. The paste shortcut works without it.',
        'A file you opened from the disk in Compare code is saved as a download. Files of your projects are saved in place, through the companion.',
        'The start page’s tiles show letters instead of site icons, and the colour tool has no eyedropper: Firefox offers neither to extensions.',
      ],
      reachTitle: 'Which Firefox reaches the companion',
      reach:
        'The tools, the comparison and scratch files work in every Firefox. The terminal and projects depend on where your Firefox comes from:',
      reachFrom: 'Your Firefox',
      reachWorks: 'Terminal and projects',
      reachRows: [
        { from: 'Mozilla’s installer, on macOS and Windows', works: 'Yes' },
        { from: 'A deb or rpm package, on Linux', works: 'Yes' },
        {
          from: 'The Snap that comes with Ubuntu',
          works: 'Yes. Ubuntu asks once whether Firefox may start it: choose Allow',
        },
        { from: 'Flatpak', works: 'No' },
        { from: 'Microsoft Store', works: 'No. Use Mozilla’s installer' },
      ],
      reachLink: 'If Firefox does not find the companion',
      privacyTitle: 'What leaves Firefox',
      privacy:
        'Nothing you type, paste or open in the tools, and there is no analytics in the extension. It contacts only devtab.dev: for the list of Pro plans, and with your licence if you turn Pro on. With the companion it talks on your computer, not over the network.',
      privacyLink: 'What stays on your computer, in full',
      questionsTitle: 'Questions',
      questions: [
        {
          q: 'How do I get Firefox’s own new tab page back?',
          a: 'Open about:addons and switch DevTab.Dev off, or remove it. Firefox shows its own page again.',
        },
        {
          q: 'Can I use it in Chrome and Firefox side by side?',
          a: 'Yes. Each browser has its own projects, scratch files and settings, and one companion serves both.',
        },
        {
          q: 'Do I need a second Pro licence for Firefox?',
          a: 'No. One licence works in three browsers at once, and Firefox counts as one of them. Enter the same key on the extension’s Pro page.',
        },
        {
          q: 'Does it work in Firefox for Android?',
          a: 'No. DevTab.Dev is for Firefox on a computer.',
        },
      ],
      endTitle: 'Open a new tab and try it',
      endBody: 'Free, no account needed.',
    },
  },
  /** The links between the legal pages, under each of them and in the footer. */
  legal: {
    label: 'Legal',
    related: 'Also read',
  },
  /**
   * The cookie banner and the choices it shares with the policy page
   * (src/lib/analytics.ts): shown only when the site is built with
   * analytics, and asked only in the EU. Working text after the design
   * gallery's banner; awaiting the owner.
   */
  consent: {
    label: 'Cookie settings',
    title: 'Cookie settings',
    text: 'We use cookies to see how the site is used and to improve it. Choose which ones to allow.',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    customise: 'Customise',
    save: 'Save my choice',
    saved: 'Your choice is saved.',
    policy: 'Cookie policy',
    settings: 'Cookie settings',
    alwaysActive: 'Always active',
    categories: {
      essential: { name: 'Essential', description: 'Needed for the site to work. They cannot be switched off.' },
      analytics: { name: 'Analytics', description: 'Help us see how visitors use the site.' },
      marketing: { name: 'Marketing', description: 'Would be used for relevant advertising. None now.' },
      personalization: { name: 'Personalisation', description: 'Would remember more of your preferences. None now.' },
    },
  },
  /**
   * The home page's sections, the header's navigation and the footer.
   * Working draft (landing-copy, 2026-12-09), awaiting the owner: part 26 of
   * texts-for-approval.md in the docs. Each catalogue has its own translation.
   */
  landing: {
    nav: {
      label: 'Main',
      menu: 'Menu',
      features: 'Features',
      how: 'How it works',
      review: 'Review',
      pro: 'Pro',
      getExtension: 'Add to Chrome',
    },
    hero: {
      badge: 'Chrome extension',
      /** The page's own badge once Firefox Add-ons has the extension; the share cards keep `badge`. */
      badgeFirefox: 'For Chrome, Edge and Firefox',
      badgeNote: 'early preview',
      title1: 'Developer tools',
      title2: 'in every new tab,',
      title3: 'and offline.',
      sub: 'JSON, JWT, Base64, hashes, regular expressions, diffs and dozens more tools open with the tab. Compare code in a real editor, and review the changes your coding agents made in your local repositories.',
      ctaPrimary: 'Add to Chrome',
      ctaSecondary: 'See the tools',
      imageAlt: 'The terminal in a Chrome tab, with the JWT tool open over it',
      stats: [
        { value: '40+', label: 'tools' },
        { value: '6', label: 'languages' },
        { value: '0', label: 'servers needed' },
      ],
    },
    /**
     * The hero's variants on the home pages that run its experiment (src/lib/heroExperiment.ts; English only, the
     * other languages show `hero`): two or three lines of the title, the last in the accent, and the line under it.
     * Drafts awaiting the owner; `projects-git-terminal` is the owner's (texts-for-approval, part 33).
     */
    heroVariants: {
      'projects-git-terminal': {
        title1: 'Your local projects,',
        title2: 'git and a terminal —',
        title3: 'in your browser.',
        sub: 'When your coding agent finishes, review what it changed, fix a line, run the tests and commit — on the files on your disk, without opening an IDE. Plus 40+ developer tools that work offline.',
      },
      projects: {
        title1: 'Your local projects,',
        title2: 'right in your browser.',
        sub: 'Review what your coding agent changed, fix a line, commit, and run the tests in a real terminal — no IDE to open. Plus 40+ offline developer tools.',
      },
      inside: {
        title1: 'Code, git and a terminal —',
        title2: 'in your browser.',
        sub: 'For the projects on your disk: diff, commit, branches, Git log and a real terminal. Opens with every new tab.',
      },
      actions: {
        title1: 'Review. Commit. Run.',
        title2: 'In your browser.',
        sub: 'Code, git and a terminal for your local repos — no IDE to open.',
      },
      agent: {
        title1: 'Your agent wrote the code.',
        title2: 'Check it in your browser.',
        sub: 'Diff, commit and a real terminal for the projects on your disk.',
      },
    },
    soon: 'Soon in the Chrome Web Store',
    tools: {
      label: 'In the extension',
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
      /** The link under the strip to the list of all tools, /tools/ (never an exact count). */
      all: 'Browse all 40+ tools',
    },
    features: {
      eyebrow: 'Features',
      title1: 'Everything a developer reaches for,',
      title2: 'one tab away.',
      body: 'DevTab.Dev replaces the new tab page with a developer workspace: offline tools, an editor to compare code, your local projects and a terminal.',
      items: [
        {
          label: 'Offline',
          title: 'Works without a network',
          body: 'Every tool runs in the browser. Nothing you type, paste or open is sent anywhere.',
        },
        {
          label: 'Review',
          title: 'See what your agents changed',
          body: 'With the companion app on macOS, Linux or Windows (preview): the changes in your repositories, commits, branches and the history of every file.',
        },
        {
          label: 'Fast',
          title: 'Open with the tab',
          body: 'Paste text into the new tab and DevTab.Dev opens the tool that fits it, or search a tool and press Enter.',
        },
        {
          label: 'Private',
          title: 'No account needed',
          body: 'All 40+ tools are free and complete, with no account. Pro adds history, saved options and more.',
        },
      ],
    },
    how: {
      eyebrow: 'How it works',
      title1: 'Three steps',
      titleEm: 'to a calmer',
      title2: 'workflow.',
      body: 'Install it, open a new tab, and connect the companion when you want your projects too.',
      steps: [
        {
          title: 'Install the extension',
          body: 'Add it from the Chrome Web Store<!-- firefox -->, Microsoft Edge Add-ons or Firefox Add-ons<!-- /firefox -->. It asks for no access to the sites you visit.',
          imageAlt: 'The new tab after installing: search a tool or paste text',
        },
        {
          title: 'Open a new tab',
          body: 'The tools are there. Search one, or paste text and let DevTab.Dev pick the tool.',
          imageAlt: 'The tools in a new tab',
        },
        {
          title: 'Review before you commit',
          body: 'Install the companion app on macOS, Linux or Windows (preview), and see the changes in your local repositories before you commit.',
          imageAlt: 'Reviewing the changes of a project before the commit',
        },
      ],
    },
    review: {
      eyebrow: 'Review',
      title1: 'Every change of the agent,',
      title2: 'before you commit it.',
      body: 'Projects shows your local git repositories in the browser: the files, what changed, commits, branches and history. The companion app reads them on your computer; nothing leaves it.',
      points: [
        'Side-by-side and inline diffs in a real editor',
        'Commit, pull and switch branches from the browser',
        'Git log, blame and the history of any lines',
      ],
      imageAlt: 'Two versions of a file side by side',
    },
    /**
     * The card under the review: Text Diff's page, where the extension's comparison runs (/tools/compare-code/,
     * src/components/tools/LiveCompare.astro). «Text Diff» stays in every language.
     */
    compare: {
      eyebrow: 'Text Diff',
      title1: 'Compare code',
      title2: 'in your browser.',
      body: 'The extension’s own editor, right on its page: paste two versions, see every change side by side, and open it over the whole window. Nothing to install; what you paste stays in your browser.',
      button: 'Open Text Diff',
      note: 'Free · no install · no account',
    },
    companion: {
      eyebrow: 'Companion',
      title1: 'Your projects and a terminal,',
      title2: 'from your computer.',
      body: 'The companion is a free program that gives the extension your local repositories and a terminal. It runs on your computer and opens no network port.',
      command: 'On macOS and Linux, one command installs it and sets it up:',
      preview: 'preview',
      download: 'Download for {system}, {processor}',
      install: 'How to install it',
      checksums: 'Checksums',
      version: 'Version {version}',
    },
    plans: {
      eyebrow: 'Plans',
      title1: 'Free to start,',
      title2: 'Pro when you need more.',
      body: 'Every tool stays free and complete. Pro remembers your work and saves you steps. Prices are on the plans page.',
      freeName: 'Free',
      freeNote: 'Every tool, with no time limit',
      freeFeatures: ['All 40+ tools, every function in full', 'Compare code side by side', 'No account needed'],
      proName: 'Pro',
      proBadge: 'Free trial',
      proNote: 'Your work remembered',
      proFeatures: [
        'Tool history and saved options',
        'Editor profiles for each project',
        'Terminal sessions that keep running',
      ],
      cta: 'See the plans',
    },
    cta: {
      eyebrow: 'Get started',
      title1: 'Make the new tab',
      titleEm: 'work',
      title2: 'for you.',
      body: 'Add DevTab.Dev to Chrome<!-- firefox -->, Edge or Firefox<!-- /firefox --> and open a new tab.',
      soonBody: 'DevTab.Dev is on its way to the Chrome Web Store.',
      button: 'Add to Chrome',
      note: 'Free, no account needed',
    },
    footer: {
      tagline: 'Developer tools in every new tab.',
      status: 'All tools work offline',
      product: 'Product',
      /** The column of the three stores (src/lib/getExtension.ts, `storeLinks`). */
      install: 'Install',
      account: 'Account',
      openSource: 'Open source',
      repoExtension: 'Extension',
      companion: 'Download the companion',
      repoCompanion: 'Companion',
      repoWebsite: 'Website',
      thirdParty: 'Third-party licences',
      fonts: 'Font licences',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. All rights reserved.',
    },
  },
  /**
   * The words every tool page shares (`/tools/<id>/`, src/lib/tools/page.ts):
   * the pages' own text, titles and descriptions come from the extension's
   * tool documentation, in the languages it is written in. These are the
   * frame around it: the draft's mark, the settings table's head, the
   * sentences of the facts the extension's code gives (limits, what stays on
   * the computer, the new tab), the video's caption and placeholders.
   */
  tools: {
    draft: 'Draft',
    draftNote: 'This page is a draft: its text awaits approval and may change.',
    settingsTable: {
      setting: 'Setting',
      does: 'What it does',
      values: 'Values',
      default: 'Default',
    },
    on: 'On',
    off: 'Off',
    machineDefault: 'Your computer’s',
    range: '{min} to {max}',
    textUpTo: 'Text, up to {max} characters',
    listUpTo: 'A list of up to {max}',
    /**
     * One sentence per limit of a tool's logic that a page names (`params.limits`), by the limit's name: a
     * constant (`MAX_INPUT`) or a field of the logic's LIMITS object (`LIMITS.maxLines`). The same name may be a
     * limit of several tools, so a sentence says what any of them measures.
     */
    limits: {
      MAX_INPUT: 'Input: up to {value} characters.',
      LIVE_INPUT: 'Result on every change: up to {value} characters.',
      MAX_DEPTH: 'Nesting: up to {value} levels.',
      MAX_TOKEN: 'Token: up to {value} characters.',
      LIVE_CHARS: 'Result on every change: up to {value} characters.',
      LIVE_INPUT_CHARS: 'Result on every change: up to {value} characters.',
      LIVE_BYTES: 'Result on every change: up to {value} bytes.',
      LIVE_ENTRIES: 'Result on every change: a list of up to {value} entries.',
      LIVE_TOTAL: 'Made on every change: up to {value} characters in all.',
      MAX_INPUT_CHARS: 'Input: up to {value} characters.',
      MAX_INPUT_BYTES: 'Input: up to {value} bytes.',
      MAX_TEXT: 'Text: up to {value} characters.',
      MAX_TEXT_INPUT: 'Text input: up to {value} characters.',
      MAX_HEX_INPUT: 'Hex input: up to {value} characters.',
      MAX_PARSE_INPUT: 'Address to parse: up to {value} characters.',
      MAX_DOCUMENT: 'Document: up to {value} characters.',
      MAX_SCHEMA: 'Schema: up to {value} characters.',
      MAX_QUERY: 'Query: up to {value} characters.',
      MAX_PATTERN: 'Pattern: up to {value} characters.',
      MAX_NAME: 'Name: up to {value} characters.',
      MAX_FIELD: 'Block, address or range: up to {value} characters.',
      MAX_LIST_CHARS: 'List: up to {value} characters.',
      MAX_HASH_CHARS: 'Hash to verify: up to {value} characters.',
      MAX_RESULT: 'Result of a replacement: up to {value} characters.',
      MAX_COPY: 'Copy of all values or all paths: up to {value} characters.',
      MAX_VISIBLE: 'Visible text: the first {value} characters.',
      MAX_FILE_BYTES: 'File: up to {value} bytes.',
      MAX_TEXT_BYTES: 'Text file: up to {value} bytes.',
      MAX_IMAGE_BYTES: 'Image file: up to {value} bytes.',
      MAX_SVG_BYTES: 'SVG file: up to {value} bytes.',
      MAX_OUTPUT: 'Output: up to {value} bytes.',
      MAX_KEPT_INPUT: 'History: an input of up to {value} bytes is kept.',
      MAX_PASSWORD_BYTES: 'Password: up to {value} bytes.',
      MAX_SALT_BYTES: 'Salt: up to {value} bytes.',
      MAX_SECRET_BYTES: 'Secret: up to {value} bytes.',
      MAX_SHOWN_BYTES: 'Bytes shown in a row: up to {value}; copying takes them all.',
      MAX_NESTING: 'Nesting: up to {value} levels.',
      MAX_PREVIEW_PIXELS: 'Preview: an image of up to {value} pixels.',
      MAX_SOURCE_PIXELS: 'Source image: up to {value} pixels.',
      MAX_OUTPUT_PIXELS: 'Result image: up to {value} pixels.',
      MAX_SIDE: 'Image to read: a longer side is scaled down to {value} pixels.',
      MAX_PNG_SIDE: 'PNG: up to {value} pixels on a side.',
      MAX_FILES: 'Files at once: up to {value}.',
      MAX_ZONES: 'Time zones in the list: up to {value}.',
      MAX_ROWS: 'Table: up to {value} rows shown.',
      MAX_TABLE_ROWS: 'Table: up to {value} rows shown.',
      MAX_PARAM_ROWS: 'Query parameters shown: up to {value}.',
      MAX_COPY_ROWS: 'Copy of a whole split: up to {value} subnets.',
      MAX_NODES: 'Values selected at one step of a query: up to {value}.',
      MAX_REFERENCED: 'Referenced schemas: up to {value}.',
      MAX_VIOLATIONS: 'Violations found: up to {value}.',
      MAX_ENUM: 'An enum: up to {value} different values.',
      MAX_KEYS: 'Keys read at once: up to {value}.',
      MAX_RSA_BITS: 'RSA key: up to {value} bits.',
      MAX_WORDS: 'Words: up to {value}.',
      MAX_SENTENCES: 'Sentences: up to {value}.',
      MAX_PARAGRAPHS: 'Paragraphs: up to {value}.',
      MAX_DIGITS: 'Digits in a field: up to {value}.',
      MIN_RADIX: 'Smallest base: {value}.',
      MAX_RADIX: 'Largest base: {value}.',
      WORD_LIST_SIZE: 'Word list: {value} words.',
      MAX_MATCHES: 'Matches found: up to {value}.',
      MAX_ENTRIES: 'List: up to {value} entries.',
      MAX_COUNT: 'Identifiers at once: up to {value}.',
      MAX_CERTIFICATES: 'Certificates in one input: up to {value}.',
      MAX_BLOCKS: 'PEM blocks looked at in one text: up to {value}.',
      TIMEOUT_MS: 'Running time: up to {value} ms.',
      LONG_TIMEOUT_MS: 'Running time when let run longer: up to {value} ms.',
      SETTLE_MS: 'A larger text is worked on {value} ms after the last change.',
      'LIMITS.maxLines': 'Text: up to {value} lines.',
      'LIMITS.maxChars': 'Text: up to {value} characters.',
      'LIMITS.liveLines': 'Result on every change: up to {value} lines.',
      'LIMITS.liveChars': 'Result on every change: up to {value} characters.',
    },
    offline: 'The tool works offline. Nothing you type, paste or open is sent anywhere.',
    historyKeeps: 'With Pro, the history keeps: {records}',
    historyNever: 'It never keeps: {never}',
    newTab: 'Paste into the field of a new tab: when DevTab.Dev recognises the text, it opens this tool.',
    shortcut: 'Keyboard shortcut: {keys}.',
    checked: 'Checked with DevTab.Dev {version}.',
    video: 'Video: {title}, {seconds} s, no sound.',
    videoPending: 'The video of this tool is being made. The steps below say what it will show.',
    subtitles: 'Subtitles',
    play: 'Play the video',
    shot: 'Picture of a step: {title}.',
    shotPending: 'The picture of this step is being made.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Breadcrumb',
      home: 'Home',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Formatting & validation',
      encoding: 'Encoding',
      converters: 'Converters',
      security: 'Security & crypto',
      text: 'Text',
      web: 'Web',
      'time-numbers': 'Time & numbers',
      generators: 'Generators',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Category: {category}',
    allTools: 'All tools',
    /**
     * The live tool on a tool page (docs/live-tools.md): its section's heading and note, the static example shown
     * until the tool is on the page (and without script), the labels of a worked example's input and result where the
     * tool's field has no name of its own, and the line with the store button under the tool; `expand` beside the
     * heading lays the tool over the whole window (`expandHint` its tooltip), `collapse` on the bar over the window puts
     * it back into the page (`collapseHint`: Escape does the same). `fold` beside the heading (Text Diff, scratches)
     * hides the tool's box down to a strip, the tool kept as it is (`foldHint`); `unfold` on the strip shows it again
     * (`unfoldHint`).
     */
    live: {
      heading: 'Try it here',
      note: 'The same tool as in the extension, running in this page: what you paste stays in your browser.',
      example: 'Example',
      input: 'Input',
      result: 'Result',
      loading: 'Loading the tool…',
      more: 'Have it in every new tab, offline, with 40+ more tools. Free, no account.',
      licences: 'Third-party licences of the tool’s code',
      expand: 'Expand',
      expandHint: 'Show the tool over the whole window',
      collapse: 'Collapse',
      collapseHint: 'Back to the page (Esc)',
      fold: 'Hide',
      foldHint: 'Hide the tool down to a strip: what is in it stays',
      unfold: 'Show',
      unfoldHint: 'Show the tool again',
    },
    /**
     * Text Diff's page: the comparison of the extension (its Compare page's editor) in the page, under the heading and
     * the note of `live` (src/components/tools/LiveCompare.astro; docs/live-tools.md, «Text Diff»). It loads only when
     * the visitor presses `open`; `size` says what that downloads ({size}: megabytes, one decimal). The Compare page's
     * own words are the extension's, in the page's language.
     */
    compare: {
      lead: 'The original on the left, the changed text on the right: the same Compare page as in the extension. Open or paste your own texts, or press the pencil above a side to edit it, and the comparison follows as you type.',
      open: 'Compare here',
      size: 'Downloads the editor once: {size} MB. Your browser keeps it for your next visit.',
      loading: 'Loading the editor…',
      failed: 'The editor did not load. The extension has the same comparison.',
      unsupported: 'This browser cannot run the editor: it needs WebGL 2. The extension has the same comparison.',
      licences: 'Third-party licences of the editor’s code',
    },
    /** "In the guide" on a tool page: the guide's pages about the tool (src/lib/tools/guide.ts). */
    guide: {
      heading: 'In the guide',
      topics: {
        tools: { title: 'Tools', reason: 'How to open a tool, its history, and what is free.' },
        privacy: { title: 'Privacy and data', reason: 'What stays on your computer, and what reaches our server.' },
        pro: { title: 'Pro', reason: 'Remembered options and the history of your tools.' },
        projects: { title: 'Projects', reason: 'Your repositories, their changes and diffs, with the companion.' },
      },
    },
    /** /tools/: the tool pages by category. */
    index: {
      /**
       * A tool's name in the list in place of its page's title, by tool id (src/lib/tools/list.ts): Text Diff's
       * title is a search phrase, under which visitors did not find it. «Text Diff» stays in every language.
       */
      names: { 'text-diff': 'Text Diff — compare code' },
      crumb: 'Tools',
      title: 'Developer tools by category',
      description:
        'The tools of DevTab.Dev, an extension for Chrome, Edge and Firefox, by category: formatting, encoding, converters, crypto, text, web, time and generators.',
      heading: 'Tools',
      lead: 'Each tool that has its own page, by category: what it does, its settings and its limits, read from its code.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    nav: 'Docs',
    label: 'Documentation',
    menu: 'Documentation pages',
    previous: 'Previous',
    next: 'Next',
    support: 'Support',
    help: 'Help',
    /** A film of the guide on its page, and the Video guide (src/lib/docs/films.ts): `steps` folds its captions as text. */
    film: {
      film: 'Video',
      next: 'Next',
      undo: 'How to undo it',
      steps: 'Steps in words',
      playFrom: 'Play from {time}',
      length: 'Length',
      pro: 'Pro',
      sections: {
        install: 'Install',
        start: 'The start page',
        tools: 'Tools',
        projects: 'Projects',
        files: 'Files and the editor',
        scratches: 'Scratches',
        compare: 'Compare code',
        git: 'Changes and commits',
        log: 'Git log and branches',
        history: 'Local history',
        terminal: 'Terminal',
        settings: 'Settings',
        pro: 'Pro',
      },
    },
  },
  notFound: {
    title: 'Page not found',
    description: 'There is no page at this address.',
    heading: 'Page not found',
    message: 'There is no page at this address.',
    home: 'Go to the home page',
    tools: 'All tools',
  },
};

export default en;

/** The shape every catalogue has: English's keys, any strings. */
export type Messages = typeof en;
