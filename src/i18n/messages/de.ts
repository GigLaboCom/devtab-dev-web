/**
 * German. Keys are English's (`messages/en.ts`), the strings are German.
 * A working translation of the working English texts (docs/localisation.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import type { Messages } from './en.ts';

export default {
  language: { name: 'Deutsch' },
  site: {
    name: wordmark,
    skipToContent: 'Zum Inhalt springen',
    account: 'Konto',
    github: 'Quellcode auf GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'Auf dieser Seite',
    themeSystem: 'Design: wie im System. Zu hell wechseln',
    themeLight: 'Design: hell. Zu dunkel wechseln',
    themeDark: 'Design: dunkel. Zum System wechseln',
    languageSwitch: 'Sprache',
    codeFont: {
      label: 'Code-Schrift und -Größe',
      font: 'Code-Schrift',
      size: 'Code-Größe',
      sizeValue: '{size} px',
      smaller: 'Code kleiner',
      larger: 'Code größer',
      reset: 'Auf Standard zurücksetzen',
    },
    zoom: { open: 'In voller Größe öffnen', openClip: 'Größer öffnen', close: 'Schließen', loading: 'Wird geladen' },
    /** The store button that names the visitor's browser, the bands and the reminder (src/components/GetExtension.astro). */
    get: {
      addTo: 'Zu {browser} hinzufügen',
      forChrome: 'Für Chrome holen',
      notIn:
        'Noch nicht in {browser}. Funktioniert am Computer in Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera und Vivaldi.',
      phone: 'Link an mich senden',
      phoneNote:
        'DevTab.Dev ist für den Computer: Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera oder Vivaldi.',
      copied: 'Link kopiert',
      edgeNote: 'Aus dem Chrome Web Store: Edge fragt einmalig, ob Erweiterungen aus anderen Stores erlaubt sind.',
      browserToo: 'DevTab.Dev funktioniert auch in {browser}',
      firefoxLink: 'Sie nutzen Firefox? So funktioniert DevTab.Dev dort',
      close: 'Schließen',
      features: {
        title: '40+ Tools, geöffnet in jedem neuen Tab.',
        body: 'Kostenlos und vollständig, ohne Konto, und sie funktionieren offline.',
      },
      review: {
        title: 'Sehen Sie, was Ihr Agent geändert hat, bevor Sie committen.',
        body: 'Kostenlos, ohne Konto. Die Begleit-App für macOS und Linux öffnet Ihre Projekte.',
      },
      toolCard: { title: 'Dieses Tool in jedem neuen Tab', body: 'Offline, mit 40+ weiteren Tools. Kostenlos.' },
      clip: {
        open: 'Was ist DevTab.Dev? Ein kurzes Video',
        caption: 'Ihre Shell, die Prüfung der Änderungen Ihres Agents und 40+ Tools, in jedem neuen Tab.',
        label: 'DevTab.Dev bei der Arbeit, ohne Ton: das Terminal, die Prüfung von Änderungen, die Tools',
      },
      toolBand: {
        title: 'Dieses Tool, in jedem neuen Tab.',
        body: 'Dasselbe Tool und 40+ weitere, offline, in DevTab.Dev. Kostenlos, ohne Konto.',
      },
      toast: {
        title: 'Gefällt Ihnen, was Sie sehen?',
        body: 'Alle Tools in jedem neuen Tab, offline. Kostenlos, ohne Konto.',
      },
      toolToast: {
        title: 'Nutzen Sie dieses Tool täglich?',
        body: 'Haben Sie es in jedem neuen Tab, offline, mit 40+ weiteren. Kostenlos, ohne Konto.',
      },
    },
  },
  pages: {
    home: {
      title: 'Projekte, Git und ein Terminal im Browser',
      description:
        'Terminal, Git-Projekte und 40+ Offline-Tools für Entwickler im Browser-Tab. Terminal und Projekte nutzen die kostenlose Begleit-App.',
    },
    pro: {
      title: 'Pro-Tarife',
      description: 'Die Pro-Tarife und ihre Preise.',
      heading: 'Pro-Tarife',
      listLabel: 'Pro-Tarife',
      perMonth: 'pro Monat',
      perYear: 'pro Jahr',
      once: 'einmalig',
      plusVat: 'zzgl. MwSt.',
      perMemberMonth: 'pro Mitglied und Monat',
      perMemberYear: 'pro Mitglied und Jahr',
      fromMembers: '{price} pro Person ab {count} Mitgliedern',
      teamsHeading: 'Für Teams',
      teamsIntro:
        'Ein Abonnement für das ganze Team. Laden Sie Mitglieder per E-Mail ein; jedes verbindet seine eigenen Browser.',
      free: 'Kostenlos',
      freeNote: 'Für immer kostenlos',
      choose: '{name} wählen',
      soon: 'Bald',
      current: 'Ihr Tarif',
      switch: 'Zu „{name}“ wechseln',
      included: 'In Ihrem Tarif enthalten',
      notOpen: 'Käufe sind noch nicht möglich.',
      trial: 'Testen Sie Pro {days} Tage kostenlos. Keine Karte nötig.',
      trialStart: 'Kostenlose Testphase starten',
      owned: 'Sie haben Pro.',
      manage: 'Lizenz verwalten',
      empty: 'Es werden noch keine Tarife angeboten.',
      unavailable: 'Die Tarife konnten nicht geladen werden. Versuchen Sie es später erneut.',
    },
    signIn: {
      title: 'Anmelden',
      description: 'Melden Sie sich mit Ihrer E-Mail-Adresse an.',
      heading: 'Anmelden',
      intro: 'Wir senden Ihnen eine E-Mail mit einem Anmeldelink und einem Code.',
      emailLabel: 'E-Mail-Adresse',
      send: 'E-Mail senden',
      sent: 'Wir haben einen Anmeldelink und einen Code an {email} gesendet.',
      sentNote: 'Öffnen Sie den Link in diesem Browser oder geben Sie den Code hier ein.',
      codeLabel: 'Code',
      verify: 'Anmelden',
      otherAddress: 'Andere Adresse verwenden',
      signedIn: 'Sie sind als {email} angemeldet.',
      signOut: 'Abmelden',
      unavailable: 'Die Anmeldung ist gerade nicht verfügbar.',
      or: 'oder',
      google: 'Weiter mit Google',
      passwordLabel: 'Passwort',
      signInPassword: 'Anmelden',
      forgot: 'Passwort vergessen?',
      noAccount: 'Noch kein Konto?',
      signUp: 'Konto erstellen',
      passwordChanged: 'Ihr neues Passwort ist gespeichert.',
      errorEmail: 'Geben Sie eine gültige E-Mail-Adresse ein.',
      errorSend: 'Die E-Mail konnte nicht gesendet werden. Versuchen Sie es später erneut.',
      errorCode: 'Dieser Code ist falsch oder abgelaufen.',
      errorLink: 'Dieser Link hat nicht funktioniert. Geben Sie stattdessen den Code aus der E-Mail ein.',
      errorRate: 'Zu viele Versuche. Versuchen Sie es später erneut.',
      errorCredentials: 'Die E-Mail-Adresse oder das Passwort ist falsch.',
      errorUnconfirmed:
        'Bestätigen Sie zuerst Ihre Adresse: Öffnen Sie den Link oder geben Sie den Code aus der E-Mail ein, die wir gesendet haben.',
      errorFailed: 'Die Anmeldung ist fehlgeschlagen. Versuchen Sie es später erneut.',
      errorGoogle:
        'Die Anmeldung mit Google ist fehlgeschlagen. Versuchen Sie es erneut oder wählen Sie einen anderen Weg.',
      errorPasswordWeak: 'Dieses Passwort ist zu schwach. Wählen Sie ein längeres.',
      errorPasswordLong: 'Dieses Passwort ist zu lang: höchstens 72 Zeichen.',
      errorPasswordMismatch: 'Die beiden Passwörter stimmen nicht überein.',
      errorInvite:
        'Dieser Link ist abgelaufen oder wurde schon verwendet. Melden Sie sich stattdessen mit der Adresse an, mit der Sie bezahlt haben.',
    },
    signUp: {
      title: 'Konto erstellen',
      description: 'Erstellen Sie ein Konto mit Ihrer E-Mail-Adresse und einem Passwort.',
      heading: 'Konto erstellen',
      intro: 'Wir senden Ihnen eine E-Mail, um die Adresse zu bestätigen.',
      confirmLabel: 'Passwort wiederholen',
      submit: 'Konto erstellen',
      haveAccount: 'Sie haben schon ein Konto?',
      signIn: 'Anmelden',
      errorExists: 'Mit dieser Adresse gibt es schon ein Konto. Melden Sie sich stattdessen an.',
    },
    forgotPassword: {
      title: 'Passwort vergessen',
      description: 'Erhalten Sie eine E-Mail, um ein neues Passwort festzulegen.',
      heading: 'Passwort vergessen',
      intro: 'Wir senden Ihnen eine E-Mail mit einem Link und einem Code, um ein neues Passwort festzulegen.',
      sent: 'Falls es ein Konto mit {email} gibt, haben wir dorthin einen Link und einen Code gesendet.',
      verify: 'Weiter',
      back: 'Zurück zur Anmeldung',
      errorLink:
        'Dieser Link hat nicht funktioniert. Geben Sie den Code aus der E-Mail ein oder fordern Sie eine neue an.',
    },
    resetPassword: {
      title: 'Neues Passwort festlegen',
      description: 'Wählen Sie ein neues Passwort für Ihr Konto.',
      heading: 'Neues Passwort festlegen',
      intro: 'Wählen Sie ein neues Passwort für {email}.',
      passwordLabel: 'Neues Passwort',
      confirmLabel: 'Neues Passwort wiederholen',
      submit: 'Passwort speichern',
      expired:
        'Diese Seite funktioniert nur direkt, nachdem Sie den Link einer E-Mail zum Zurücksetzen des Passworts geöffnet oder ihren Code eingegeben haben.',
      again: 'Neue E-Mail anfordern',
      errorSame: 'Das neue Passwort muss sich vom alten unterscheiden.',
      errorUpdate: 'Das Passwort konnte nicht gespeichert werden. Versuchen Sie es später erneut.',
    },
    connect: {
      title: 'Erweiterung verbinden',
      description: 'Verbinden Sie die Erweiterung in diesem Browser mit Ihrem Konto.',
      heading: 'Erweiterung verbinden',
      working: 'Die Erweiterung in diesem Browser wird verbunden…',
      connected: 'Fertig: Die Erweiterung in diesem Browser hat jetzt Ihre Lizenz.',
      noExtension:
        'Die Erweiterung ist in diesem Browser nicht installiert, oder es ist eine Version, die sich nicht verbinden kann.',
      noLicence: 'Ihr Konto hat noch keine aktive Lizenz.',
      seats: 'Ihre Lizenz ist bereits in so vielen Browsern aktiv, wie sie erlaubt. Trennen Sie zuerst einen.',
      inactive: 'Ihre Lizenz ist nicht aktiv: Das Abonnement ist beendet oder der Schlüssel wurde gesperrt.',
      failed:
        'Die Erweiterung konnte nicht verbunden werden. Versuchen Sie es erneut oder geben Sie Ihren Lizenzschlüssel in der Erweiterung ein.',
      keyNote:
        'Sie können stattdessen jederzeit Ihren Lizenzschlüssel in der Erweiterung eingeben.<!-- firefox --> In Firefox geht es nur so: Dort erreicht diese Website die Erweiterung nicht.<!-- /firefox -->',
      plans: 'Tarife ansehen',
    },
    checkout: {
      title: 'Kasse',
      description: 'Kaufen Sie einen Tarif, mit oder ohne Konto.',
      heading: 'Kasse',
      membersLabel: 'Mitglieder',
      membersNote: 'Mindestens {count}. Sie können die Anzahl auf der Zahlungsseite und später ändern.',
      signedInAs: 'Sie kaufen als {email}: Die Lizenz geht an dieses Konto.',
      notYou: 'Nicht Sie?',
      pay: 'Weiter zur Zahlung',
      guestNote:
        'Kein Konto nötig: Die Zahlungsseite fragt nach Ihrer E-Mail-Adresse, und die Lizenz geht an das Konto dieser Adresse. Gibt es noch keins, senden wir Ihnen per E-Mail einen Link, um es zu öffnen.',
      payGuest: 'Ohne Konto kaufen',
      signInFirst: 'Melden Sie sich zum Kaufen an: Die Lizenz geht an Ihr Konto.',
      signInToBuy: 'Zum Kaufen anmelden',
      continueHeading: 'Weiter zur Zahlung',
      continueNote: 'Sie werden zur Zahlungsseite weitergeleitet…',
      continue: 'Weiter zur Zahlung',
      notForSale: 'Dieser Tarif kann jetzt nicht gekauft werden.',
      plans: 'Tarife ansehen',
      errorUnavailable: 'Dieser Tarif kann jetzt nicht gekauft werden.',
      errorOwned: 'Sie haben bereits einen kostenpflichtigen Tarif. Wechseln Sie ihn, statt einen weiteren zu kaufen.',
      errorMembers: 'Wählen Sie {min} bis 1000 Mitglieder.',
      errorSignedOut: 'Sie sind nicht mehr angemeldet. Melden Sie sich erneut an, um zu kaufen.',
      errorGuestOff: 'Kaufen ohne Konto ist gerade nicht möglich. Melden Sie sich zum Kaufen an.',
      errorPayments: 'Die Zahlung konnte nicht gestartet werden. Versuchen Sie es später erneut.',
      modalLabel: 'Zahlung',
      modalClose: 'Schließen',
      modalLoading: 'Zahlungsformular wird geladen…',
    },
    trial: {
      title: 'Kostenlose Testphase',
      description: 'Testen Sie Pro kostenlos, ohne Karte.',
      heading: 'Kostenlose Testphase',
      intro: 'Testen Sie Pro {days} Tage kostenlos. Keine Karte nötig, und am Ende wird nichts berechnet.',
      signedInAs: 'Sie starten sie als {email}. Eine Testphase pro E-Mail-Adresse.',
      start: 'Kostenlose Testphase starten',
      signInNote:
        'Melden Sie sich an, um sie zu starten: Die Testphase gehört zu Ihrem Konto, eine pro E-Mail-Adresse.',
      signIn: 'Zum Starten anmelden',
      off: 'Derzeit wird keine kostenlose Testphase angeboten.',
      plans: 'Tarife ansehen',
      startedHeading: 'Ihre Testphase hat begonnen',
      startedNote: 'Sie läuft bis {date}.',
      keyLabel: 'Ihr Lizenzschlüssel',
      keyNote:
        'Kopieren Sie ihn jetzt: Er wird nur einmal angezeigt. Das Verbinden über Ihr Konto braucht keinen Schlüssel.',
      connect: 'Erweiterung verbinden',
      errorUsed: 'Diese E-Mail-Adresse hatte schon eine kostenlose Testphase.',
      errorNotEligible: 'Die kostenlose Testphase ist für alle, die noch keine Lizenz gekauft haben.',
      errorSignedOut: 'Sie sind nicht mehr angemeldet. Melden Sie sich erneut an, um die Testphase zu starten.',
      errorUnavailable: 'Die Testphase konnte nicht gestartet werden. Versuchen Sie es später erneut.',
    },
    thanks: {
      title: 'Ihr Kauf',
      description: 'Wie Ihr Kauf verlaufen ist.',
      heading: 'Ihr Kauf',
      nothing:
        'Hier gibt es nichts anzuzeigen. Öffnen Sie diese Seite in dem Browser, in dem Sie bezahlt haben, oder melden Sie sich mit der Adresse an, mit der Sie bezahlt haben.',
      open: 'Ihre Zahlung wird bestätigt. Das dauert ein paar Sekunden.',
      openGuest:
        'Sobald sie durch ist, geht die Lizenz an das Konto der Adresse, mit der Sie bezahlt haben. Gibt es noch keins, senden wir Ihnen per E-Mail einen Link, um es zu öffnen.',
      reload: 'Seite neu laden',
      waiting: 'Warten auf die Zahlungsbestätigung…',
      waitingSlow:
        'Die Bestätigung dauert länger als üblich. Laden Sie die Seite in einer Minute neu; hier erscheinen Ihr Lizenzschlüssel und die Schritte zum Verbinden der Erweiterung.',
      handing: 'Pro wird in DevTab.Dev in diesem Browser aktiviert…',
      active: 'Pro ist jetzt in DevTab.Dev aktiv.',
      hasLicence:
        'DevTab.Dev in diesem Browser hat bereits eine Lizenz. Um diese zu verwenden, geben Sie den Schlüssel in der Erweiterung ein.',
      expired: 'Dieser Kauf ist abgelaufen, bevor er bezahlt wurde.',
      done: 'Vielen Dank! Ihre Lizenz ist aktiv.',
      keyLabel: 'Ihr Lizenzschlüssel',
      keyNote:
        'Kopieren Sie ihn jetzt: Er wird nur einmal angezeigt. Sie können ihn statt des Verbindens in der Erweiterung eingeben.',
      keyHint: 'Ihr Lizenzschlüssel endet auf {hint}.',
      connect: 'Erweiterung verbinden',
      connectNote:
        'Verbinden Sie die Erweiterung in diesem Browser mit Ihrem Konto; dann braucht sie keinen Schlüssel.<!-- firefox --> Geben Sie in Firefox stattdessen den Schlüssel in der Erweiterung ein.<!-- /firefox -->',
      setPassword: 'Passwort festlegen',
      passwordNote:
        'Optional: um sich beim nächsten Mal mit einem Passwort anzumelden. Sie können sich jederzeit per E-Mail anmelden.',
      invited:
        'Sehen Sie in Ihr Postfach: Wir haben an die Adresse, mit der Sie bezahlt haben, einen Link gesendet, um Ihr Konto zu öffnen. Dort finden Sie die Lizenz und auch das Verbinden der Erweiterung.',
      existing:
        'Die Lizenz ist in Ihrem Konto. Melden Sie sich mit der Adresse an, mit der Sie bezahlt haben, um die Erweiterung zu verbinden.',
      signIn: 'Anmelden',
      plans: 'Tarife ansehen',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Ihre Lizenzen',
      description: 'Ihre Pro-Lizenzen und Ihr Abonnement.',
      heading: 'Ihre Lizenzen',
      signedInAs: 'Angemeldet als {email}.',
      none: 'Dieses Konto hat keine Lizenzen.',
      noneNote: 'Mit einer anderen E-Mail-Adresse gekauft? Melden Sie sich ab und mit dieser wieder an.',
      plans: 'Tarife ansehen',
      listLabel: 'Lizenzen',
      kindSubscription: 'Abonnement',
      kindLifetime: 'Lifetime',
      kindTrial: 'Kostenlose Testphase',
      kindComplimentary: 'Geschenkt',
      statusActive: 'Aktiv',
      statusEnded: 'Beendet',
      statusRevoked: 'Widerrufen',
      renews: 'Verlängert sich am {date}.',
      nextPlan: '{name} beginnt am {date}.',
      endsOn: 'Endet am {date}.',
      endedOn: 'Endete am {date}.',
      trialEnds: 'Die Testphase endet am {date}.',
      noEnd: 'Kein Enddatum.',
      lifetimeNote: 'Einmal bezahlt: Sie verlängert sich nicht, und es gibt kein Abonnement zu verwalten.',
      trialNote: 'Eine Testphase endet von selbst: Es gibt nichts zu kündigen, und es wird nichts berechnet.',
      complimentaryNote: 'Ohne Zahlung vergeben: Es gibt kein Abonnement zu verwalten.',
      key: 'Lizenzschlüssel, endet auf {hint}',
      portal: 'Abonnement verwalten',
      portalNote:
        'Tarif ändern, kündigen oder fortsetzen, Karte aktualisieren und Rechnungen abrufen auf der Seite des Zahlungsanbieters.',
      checkNow:
        'Änderungen erreichen die Erweiterung bei ihrer nächsten Prüfung. Um sie sofort zu sehen, klicken Sie in der Erweiterung auf „Jetzt prüfen“.',
      continueHeading: 'Weiter zu Ihrem Abonnement',
      continueNote: 'Die Seite des Zahlungsanbieters wird geöffnet …',
      continue: 'Weiter',
      errorNotFound: 'Diese Lizenz gehört nicht zu Ihrem Konto.',
      errorNoProvider: 'Zu dieser Lizenz gibt es kein Abonnement zu verwalten.',
      errorSignedOut: 'Sie sind nicht mehr angemeldet. Melden Sie sich erneut an, um Ihr Abonnement zu verwalten.',
      errorUnavailable: 'Die Seite des Zahlungsanbieters konnte nicht geöffnet werden. Versuchen Sie es später erneut.',
      errorLoad: 'Ihre Lizenzen konnten nicht geladen werden. Versuchen Sie es später erneut.',
      switchHeading: 'Zu „{name}“ wechseln',
      switchNow:
        'Sie zahlen heute den Preis von „{name}“ abzüglich des nicht genutzten Teils Ihres aktuellen Tarifs. Der Betrag steht auf der nächsten Seite, bevor Sie bestätigen.',
      switchLater:
        '„{name}“ beginnt am {date}, wenn der bezahlte Zeitraum abgelaufen ist. Heute wird nichts abgebucht und nichts erstattet.',
      switchLaterNoDate:
        '„{name}“ beginnt, wenn der bezahlte Zeitraum abgelaufen ist. Heute wird nichts abgebucht und nichts erstattet.',
      switchLifetime:
        'Sie zahlen den Preis von „{name}“ einmalig, abzüglich des nicht genutzten Teils Ihres aktuellen Tarifs. Danach endet Ihr Abonnement von selbst, es fallen keine weiteren Zahlungen an.',
      switchSame: '„{name}“ ist der Tarif, den Sie haben.',
      switchNothing: 'Sie haben „{name}“: Es gibt nichts zu wechseln.',
      errorNotSubscription: 'Diese Lizenz hat kein aktives Abonnement, von dem aus gewechselt werden kann.',
    },
    /**
     * After the extension is removed, /uninstalled/: the page Chrome opens
     * then (the extension's `runtime.setUninstallURL`, nothing in the
     * address). A short thanks, where to report a problem, the way back to
     * the store. No form; not indexed. Working text.
     */
    uninstalled: {
      title: 'DevTab.Dev wurde entfernt',
      description:
        'DevTab.Dev wurde aus Ihrem Browser entfernt. Melden Sie, was nicht funktioniert hat, oder fügen Sie die Erweiterung wieder aus dem Store hinzu.',
      heading: 'DevTab.Dev wurde entfernt',
      thanks: 'Danke, dass Sie es ausprobiert haben.',
      problem: 'Hat etwas nicht funktioniert? {link}.',
      problemLink: 'Problem auf GitHub melden',
      back: 'Sie haben es sich anders überlegt? <!-- until-firefox -->{link}<!-- /until-firefox --><!-- firefox -->Fügen Sie DevTab.Dev wieder über den {link}, über {edge} oder über {firefox} hinzu<!-- /firefox -->.',
      backLink:
        '<!-- until-firefox -->DevTab.Dev wieder aus dem Chrome Web Store hinzufügen<!-- /until-firefox --><!-- firefox -->Chrome Web Store<!-- /firefox -->',
      backEdge: 'Microsoft Edge Add-ons',
      backFirefox: 'Firefox Add-ons',
      companion: 'Haben Sie auch die Begleit-App installiert? Sie bleibt auf Ihrem Computer: {link}.',
      companionLink: 'so entfernen Sie sie',
      /**
       * The form after removal (src/components/UninstallFeedback.astro), shown when the deployment has a Turnstile
       * site key: each question and answer by its id in config/uninstall-feedback.json, whose English words the
       * English ones equal (tests/uninstall-feedback.test.ts). Draft texts, awaiting the owner.
       */
      form: {
        heading: 'Sagen Sie uns, warum Sie es entfernt haben',
        intro:
          'Alle Fragen sind freiwillig: Beantworten Sie mindestens eine oder schreiben Sie einen Kommentar. Das hilft uns zu beheben, was nicht funktioniert hat.',
        several: 'Mehrere Antworten möglich.',
        notChosen: 'Nicht gewählt',
        questions: {
          reasons: {
            question: 'Warum haben Sie DevTab.Dev entfernt?',
            answers: {
              not_working: 'Es hat nicht funktioniert',
              companion: 'Die Begleit-App einzurichten war zu schwierig',
              terminal: 'Das Terminal hat bei mir nicht funktioniert',
              projects: 'Die Projekte haben bei mir nicht funktioniert',
              missing_feature: 'Eine Funktion, die ich brauche, fehlt',
              other_tool: 'Ich nutze ein anderes Tool',
              not_needed: 'Ich brauche es nicht mehr',
              other: 'Etwas anderes',
            },
          },
          stage: {
            question: 'Wo hat es für Sie aufgehört zu funktionieren?',
            answers: {
              install: 'Beim Installieren der Erweiterung',
              start_page: 'Auf der Seite im neuen Tab',
              tools: 'Bei den Tools',
              companion: 'Beim Installieren oder Verbinden der Begleit-App',
              projects: 'Beim Öffnen meiner Projekte',
              terminal: 'Im Terminal',
              pro: 'Beim Kaufen oder Aktivieren von Pro',
              none: 'Es hat nicht aufgehört zu funktionieren',
            },
          },
          usage: {
            question: 'Wie lange haben Sie es genutzt?',
            answers: {
              under_day: 'Weniger als einen Tag',
              days: 'Ein paar Tage',
              weeks: 'Ein paar Wochen',
              months: 'Monate',
            },
          },
          comeback: {
            question: 'Was würde Sie zurückbringen?',
            answers: {
              easier_setup: 'Eine einfachere Einrichtung',
              fixes: 'Eine Lösung für das, was nicht funktioniert hat',
              missing_feature: 'Die Funktion, die mir fehlt',
              lower_price: 'Ein niedrigerer Preis für Pro',
              better_docs: 'Eine verständlichere Dokumentation',
              nothing: 'Nichts, ich bin damit fertig',
            },
          },
        },
        comment: 'Möchten Sie uns noch etwas sagen?',
        commentNote: 'Bis zu {max} Zeichen.',
        email: 'E-Mail-Adresse (nur wenn Sie eine Antwort möchten)',
        emailNote: 'Nur, um Ihnen zu antworten: Sie kommt in keine Mailingliste.',
        privacy:
          'Ihre Antworten, die Sprache der Seite, die Version der Erweiterung<!-- until-firefox -->, <!-- /until-firefox --><!-- firefox --> und <!-- /firefox -->Ihr Betriebssystem<!-- firefox --> (nicht bei Firefox)<!-- /firefox -->, Ihr Browser und Ihre IP-Adresse gehen per E-Mail an die Menschen, die DevTab.Dev machen, und Cloudflare Turnstile prüft, dass Sie kein Bot sind. {link}.',
        privacyLink: 'Datenschutzerklärung',
        noScript:
          'Zum Senden dieses Formulars wird JavaScript gebraucht, das in diesem Browser ausgeschaltet ist: Damit wird geprüft, dass Sie kein Bot sind. Ein Problem auf GitHub melden können Sie trotzdem.',
        send: 'Senden',
        sending: 'Wird gesendet …',
        sent: 'Danke: Ihre Antworten wurden gesendet.',
        errorNoAnswer: 'Beantworten Sie mindestens eine Frage oder schreiben Sie einen Kommentar.',
        errorWait: 'Warten Sie, bis die Prüfung, dass Sie kein Bot sind, fertig ist, und senden Sie dann erneut.',
        errorWidget:
          'Die Prüfung, dass Sie kein Bot sind, wurde nicht geladen, deshalb kann das Formular nicht gesendet werden. Ein Problem auf GitHub melden können Sie trotzdem.',
        errorInvalid: 'Im Formular stimmt etwas nicht: Prüfen Sie die E-Mail-Adresse.',
        errorVerification: 'Die Prüfung, dass Sie kein Bot sind, ist fehlgeschlagen. Versuchen Sie es erneut.',
        errorRate: 'Zu viele Versuche. Warten Sie eine Minute und versuchen Sie es erneut.',
        errorUnavailable: 'Das Senden ist gerade nicht möglich. Versuchen Sie es später erneut.',
        errorMail: 'Ihre Antworten konnten gerade nicht gesendet werden. Versuchen Sie es in ein paar Minuten erneut.',
        errorNetwork: 'Der Server ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
      },
    },
    terms: {
      title: 'Nutzungsbedingungen',
      description:
        'Die Bedingungen für die Nutzung der Erweiterung DevTab.Dev, ihrer Begleit-App und dieser Website: Tarife, Testphase, Lizenzen, Kündigung, Erstattung, Haftung.',
      heading: 'Nutzungsbedingungen',
      updated: 'Zuletzt aktualisiert: 30. Dezember 2026',
      intro:
        'Willkommen bei DevTab.Dev, bereitgestellt von {operator}. Mit der Installation oder Nutzung der <!-- until-firefox -->Chrome-<!-- /until-firefox -->Erweiterung DevTab.Dev<!-- firefox --> für Chrome, Edge oder Firefox<!-- /firefox -->, ihrer Begleit-App oder dieser Website erklären Sie sich mit diesen Bedingungen einverstanden. Wenn Sie nicht einverstanden sind, nutzen Sie sie bitte nicht.',
      sections: [
        {
          heading: 'Was DevTab.Dev ist',
          paragraphs: [
            'DevTab.Dev ist <!-- until-firefox -->eine Chrome-Erweiterung<!-- /until-firefox --><!-- firefox -->eine Erweiterung für Chrome, Edge und Firefox<!-- /firefox --> mit:',
          ],
          items: [
            'Entwickler-Tools auf der Seite „Neuer Tab“, die offline in Ihrem Browser funktionieren;',

            'einer optionalen Begleit-App auf Ihrem Computer, die der Erweiterung Ihre lokalen Repositories (Dateien, Änderungen, Commits) und ein Terminal bereitstellt;',

            'Pro, einem kostenpflichtigen Tarif, der den Tools ein Gedächtnis gibt (ihr Verlauf, gespeicherte Optionen) und mehr; die Tarifseite listet alles auf.',
          ],
        },
        {
          heading: 'Tarife und Preise',
          paragraphs: [
            'Jedes Tool ist kostenlos und funktioniert vollständig, ohne Konto. Pro ist ein Abonnement, das monatlich oder jährlich bezahlt wird, oder Lifetime: einmal bezahlt, ohne Verlängerung und ohne Enddatum. Wo Team-Tarife angeboten werden, werden sie pro Mitglied bezahlt.',

            'Die Preise auf der Tarifseite verstehen sich ohne MwSt. Beim Bezahlen wird die für Sie geltende MwSt. hinzugefügt und der Gesamtbetrag vor der Zahlung angezeigt.',
            'Sie können Ihren Tarif in Ihrem Konto wechseln. Ein Wechsel von monatlich auf jährlich oder auf Lifetime gilt sofort: Sie zahlen den neuen Preis abzüglich des nicht genutzten Teils des bereits bezahlten Zeitraums, und Lifetime beendet das Abonnement. Ein Wechsel von jährlich auf monatlich gilt, wenn das bezahlte Jahr abgelaufen ist, ohne Erstattung.',
          ],
          items: [],
        },
        {
          heading: 'Kostenlose Testphase',
          paragraphs: [
            'Wir können eine kostenlose Testphase von Pro ohne Karte anbieten, für die Anzahl an Tagen, die die Tarifseite zeigt. Eine Testphase gibt es pro E-Mail-Adresse einmal und sie setzt ein Konto voraus; nach einem Kauf wird sie nicht angeboten. Sie endet von selbst, und es wird nichts berechnet.',
          ],
          items: [],
        },
        {
          heading: 'Ihr Konto',
          paragraphs: [
            'Die Erweiterung braucht kein Konto. Die kostenlose Testphase und die Verwaltung von Pro brauchen eines auf dieser Website. Wo es angeboten wird, können Sie ohne Anmeldung kaufen: Die Lizenz geht an das Konto der E-Mail-Adresse, mit der Sie bezahlen, und wenn es keines gibt, eröffnen wir eines und senden Ihnen per E-Mail einen Link dazu.',
            'Halten Sie Ihre Anmeldedaten geheim: Sie sind dafür verantwortlich, was mit Ihrem Konto geschieht. Wir können ein Konto sperren oder schließen, das gegen diese Bedingungen verstößt.',
          ],
          items: [],
        },
        {
          heading: 'Lizenzschlüssel',
          paragraphs: [
            'Ein Kauf gibt Ihnen einen Lizenzschlüssel, der Pro in der Erweiterung einschaltet. Eine Lizenz funktioniert in einer begrenzten Anzahl von Browsern gleichzeitig; wenn Sie Pro in einem davon in der Erweiterung deaktivieren, wird dessen Platz frei.',
            'Veröffentlichen oder verkaufen Sie Ihren Schlüssel nicht weiter. Wir können einen Schlüssel widerrufen, der öffentlich geteilt wird, und eine Lizenz endet, wenn ihre Zahlung erstattet oder angefochten wird.',
          ],
          items: [],
        },
        {
          heading: 'Zulässige Nutzung',
          paragraphs: ['Sie verpflichten sich, Folgendes nicht zu tun:'],
          items: [
            'die Lizenzprüfung, die Pro freischaltet, zu umgehen oder anderen dabei zu helfen;',
            'DevTab.Dev für etwas Rechtswidriges, Schädliches oder Irreführendes zu nutzen;',
            'unsere Server oder die Nutzung durch andere zu stören oder die Server zu überlasten.',
          ],
        },
        {
          heading: 'Zahlungen',
          paragraphs: [
            'Pro wird über Link verkauft, einen Dienst von Stripe, wie der Bezahlvorgang vor der Zahlung zeigt. Für den Verkauf, die Belege und den Zahlungssupport gelten die Bedingungen von Link, und auf Ihrem Kontoauszug kann Link stehen. Ihre Kartendaten sehen oder speichern wir nie.',
          ],
          items: [],
        },
        {
          heading: 'Verlängerung und Kündigung',
          paragraphs: [
            'Ein Abonnement verlängert sich am Ende jedes Zeitraums, bis Sie es kündigen. Sie können jederzeit in Ihrem Konto kündigen; Pro bleibt bis zum Ende des bezahlten Zeitraums eingeschaltet. Lifetime verlängert sich nicht: Es gibt nichts zu kündigen.',
            'Wenn Pro endet, wird nichts gelöscht, was Sie in der Erweiterung gespeichert haben.',
          ],
          items: [],
        },
        {
          heading: 'Erstattungen',
          paragraphs: [
            'Wenn Sie Verbraucher in der EU sind, kann Ihnen das Gesetz 14 Tage geben, um vom Kauf zurückzutreten; diese Bedingungen nehmen Ihnen dieses Recht nicht, und beim Bezahlen werden Sie nicht gebeten, darauf zu verzichten. Darüber hinaus wird ein begonnener Zeitraum nicht erstattet.',

            'Wenn Pro nicht wie beschrieben funktioniert, schreiben Sie uns an {email}, und wir bringen es in Ordnung oder erstatten Ihnen den Betrag. Sie können auch Link, der es verkauft hat, zu einer Zahlung fragen; in manchen Fällen erstattet Link selbst.',
          ],
          items: [],
        },
        {
          heading: 'Der Quellcode und der Name',
          paragraphs: [
            'Der Quellcode der Erweiterung ist unter der Fair Core License (FCL-1.0-ALv2) veröffentlicht. Diese Bedingungen schränken die Rechte, die diese Lizenz für den Code gibt, nicht ein. Der Name DevTab.Dev und seine Icons sind nicht lizenziert: Ein eigener Build erscheint unter einem eigenen Namen.',
          ],
          items: [],
        },
        {
          heading: 'Ihre Inhalte',
          paragraphs: [
            'Was Sie in den Tools eingeben, einfügen oder öffnen, und Ihre Repositories bleiben Ihre und auf Ihrem Computer. Wir erhalten sie nicht; die Datenschutzerklärung sagt, was wir erhalten.',
          ],
          items: [],
        },
        {
          heading: 'Keine Gewährleistung und unsere Haftung',
          paragraphs: [
            'Die Tools und die Prüfung laufen auf Ihrem Computer; prüfen Sie ihre Ergebnisse, bevor Sie sich darauf verlassen. DevTab.Dev wird bereitgestellt, wie es ist, ohne Gewährleistungen über die gesetzlich vorgeschriebenen hinaus.',
            'Soweit das Gesetz es erlaubt, haften wir nicht für verlorene Daten, entgangenen Gewinn oder Geschäfte oder für mittelbare Schäden, und unsere Gesamthaftung ist auf das begrenzt, was Sie uns in den letzten 12 Monaten gezahlt haben. Dies beschränkt nicht die Haftung für Vorsatz, grobe Fahrlässigkeit, Verletzung von Leben, Körper oder Gesundheit oder dort, wo das Gesetz keine Beschränkung zulässt.',
          ],
          items: [],
        },
        {
          heading: 'Beendigung',
          paragraphs: [
            'Sie können DevTab.Dev jederzeit nicht mehr nutzen. Wir können Ihren Zugang sperren oder beenden, wenn Sie gegen diese Bedingungen verstoßen.',
          ],
          items: [],
        },
        {
          heading: 'Änderungen dieser Bedingungen',
          paragraphs: [
            'Wir können diese Bedingungen ändern; das Datum oben sagt, wann sie zuletzt geändert wurden. Eine Änderung, die ein kostenpflichtiges Abonnement betrifft, teilen wir Ihnen vor ihrem Inkrafttreten per E-Mail mit.',
          ],
          items: [],
        },
        {
          heading: 'Anwendbares Recht',
          paragraphs: [
            'Für diese Bedingungen gilt das Recht der Bundesrepublik Deutschland, unter Ausschluss seiner Regeln über Rechtswahl. Wenn Sie Verbraucher in der EU sind, bleibt Ihnen zudem der Schutz der zwingenden Gesetze Ihres Landes erhalten.',
            'Diese Bedingungen sind auf Englisch verfasst; die Übersetzungen dienen Ihrer Bequemlichkeit, und der englische Text hat Vorrang.',
          ],
          items: [],
        },
        {
          heading: 'Kontakt',
          paragraphs: ['Fragen zu diesen Bedingungen: {email} oder {site}.'],
          items: [],
        },
      ],
    },
    privacy: {
      title: 'Datenschutzerklärung',
      description:
        'Was die Erweiterung DevTab.Dev, ihre Begleit-App und diese Website erfassen, warum, wo es liegt und wie lange, und wie Sie Ihre Rechte ausüben.',
      heading: 'Datenschutzerklärung',
      updated: 'Zuletzt aktualisiert: 30. Dezember 2026',
      intro:
        'DevTab.Dev ist so gebaut, dass Ihre Arbeit auf Ihrem Computer bleibt. Diese Erklärung beschreibt, was die Erweiterung, ihre Begleit-App und diese Website mit Daten tun und welche wenigen Daten wir erhalten.',
      sections: [
        {
          heading: 'Wer verantwortlich ist',
          paragraphs: [
            'Verantwortlich für Ihre personenbezogenen Daten ist {operator}. Schreiben Sie an {email}, wenn Sie etwas zu dieser Erklärung wissen möchten.',
          ],
          items: [],
        },
        {
          heading: 'Die Erweiterung',
          paragraphs: [
            'Die Tools laufen in Ihrem Browser und senden nie, was Sie in ihnen eingeben, einfügen oder öffnen. Ihre Einstellungen und der Verlauf der Tools, solange Sie ihn eingeschaltet lassen, liegen im Speicher der Erweiterung auf Ihrem Gerät; Geheimnisse im Verlauf werden nur mit Ihrem Master-Passwort verschlüsselt gespeichert. Sie können sie jederzeit in der Erweiterung löschen.',
            'Die Erweiterung verlangt keinen Zugriff auf die Websites, die Sie besuchen, fügt nichts in Webseiten ein und enthält keinen Code für Analyse, Werbung oder Tracking. Ihr gesamter Code ist mit ihr verpackt; sie lädt keinen Code aus dem Internet.',

            'Pro-Tarife. In der kostenlosen Version lädt die Erweiterung die Liste der Pro-Tarife nur dann von unserem Server, wenn Sie auf Tarife ansehen oder Erneut versuchen klicken; mit Pro aktualisiert sie die Liste außerdem beim Öffnen der Einstellungen, wenn sie älter als einen Tag ist. Die Anfrage nennt höchstens die Sprache, in der die Erweiterung angezeigt wird, und sonst nichts über Sie oder darüber, was Sie in den Tools tun; Ihr Browser fügt nur hinzu, was er jeder Anfrage hinzufügt (Ihre IP-Adresse sowie Name und Version des Browsers).',

            'Pro-Lizenz. Wenn Sie Pro aktivieren, sendet die Erweiterung den eingegebenen Lizenzschlüssel und eine Zufallszahl, die sie für diese Installation erzeugt, an unseren Lizenzserver, um den Kauf zu bestätigen.<!-- firefox --> Firefox fragt Sie, bevor die Erweiterung sie senden darf.<!-- /firefox --> Danach sendet sie, etwa einmal pro Woche, solange Sie die Erweiterung nutzen, nur die Lizenznummer, diese Installationsnummer und ein dafür ausgestelltes zufälliges Geheimnis; die Antwort besagt, ob Pro noch eingeschaltet ist oder, wenn eine Lizenz abgelaufen ist, nennt die Lizenz, die sie in Ihrem Konto ersetzt hat. Sie lädt außerdem die öffentlichen Schlüssel herunter, mit denen sie diese Antworten prüft. Sie sendet nie etwas, was Sie in den Tools eingeben, einfügen oder öffnen, Ihre Einstellungen oder Ihren Verlauf. Wenn Sie Pro in den Einstellungen deaktivieren, wird die Lizenz aus diesem Browser entfernt und die Installation auf dem Server freigegeben.',
            'Verbindung von dieser Website. Nur Seiten dieser Website können mit der Erweiterung sprechen<!-- firefox -->, in Firefox allerdings auch sie nicht: Dort geben Sie den Lizenzschlüssel selbst in der Erweiterung ein. In den anderen Browsern gilt: Wenn<!-- /firefox --><!-- until-firefox -->. Wenn<!-- /until-firefox --> Sie angemeldet sind und Pro von hier aus verbinden, fragt die Seite die Erweiterung nach ihrer Installationsnummer und danach, ob Pro aktiv ist, und übergibt ihr die Aktivierung, die sie für Ihr Konto erstellt hat; nach einem Kauf ohne Konto übergibt sie den Lizenzschlüssel, den sie Ihnen gerade angezeigt hat.',
            'Scratches. Scratch-Dateien werden im Speicher der Erweiterung auf Ihrem Gerät aufbewahrt. Ist die Begleit-App verbunden, werden sie außerdem als Dateien in deren Ordner auf Ihrem Computer aufbewahrt, sofern Sie das nicht in den Einstellungen ausschalten. Wenn Sie dafür die Chrome-Synchronisierung einschalten, kopiert Chrome sie über Ihr Google-Konto auf Ihre anderen Computer; diese Kopie liegt zwischen Ihnen und Google, und wir erhalten sie nicht. In Microsoft Edge kopiert sie die eigene Synchronisierung von Edge über Ihr Microsoft-Konto; diese Kopie liegt zwischen Ihnen und Microsoft.<!-- firefox --> In Firefox kopiert sie die Firefox-Synchronisierung über Ihr Mozilla-Konto; diese Kopie liegt zwischen Ihnen und Mozilla.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'Wofür die Berechtigungen der Erweiterung dienen',
          paragraphs: [
            'Jede Berechtigung wird nur für die hier genannte Funktion verwendet. Um die optionalen wird erst gebeten, wenn Sie diese Funktion einschalten, und sie können wieder entzogen werden; was sie lesen, wird nie an uns oder an andere gesendet.',
          ],
          items: [
            'storage: speichert Ihre Einstellungen und Ihre Arbeit in der Erweiterung auf Ihrem Gerät; mit der Synchronisierung des Browsers selbst (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->) nur die Scratches, und nur wenn Sie das einschalten;',
            'search: sendet eine Suche, die Sie im neuen Tab eingeben, an die in <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->Ihrem Browser<!-- /firefox --> gewählte Suchmaschine;',
            'topSites und favicon (optional): die Kacheln „Meistbesucht“ und die Icons der Websites<!-- firefox -->; Firefox hat keine Berechtigung favicon, dort zeigen die Kacheln Buchstaben<!-- /firefox -->;',
            'history (optional): die Kacheln „Zuletzt geöffnet“; die Erweiterung ändert Ihren Verlauf nie;',
            'sessions und tabs (optional): die Kacheln „Zuletzt geschlossen“, nur von diesem Gerät;',
            'tabs (optional) zeigt außerdem Titel und Adressen Ihrer offenen Tabs, wenn Sie daraus ein Projekt erstellen und auf die Schaltfläche klicken, die sie anzeigt; gespeichert werden nur die von Ihnen gewählten, auf Ihrem Gerät;',
            'tabGroups (optional): hält die Tabs jedes Projekts in einer Tabgruppe mit seinem Namen und seiner Farbe zusammen und erstellt ein Projekt aus einer Gruppe; dafür liest die Erweiterung Namen und Farben der Gruppen;',
            'activeTab (optional): speichert den Tab, auf dem Sie sind, in einem Projekt; die Erweiterung liest Adresse und Titel nur des Tabs, auf dem Sie auf ihre Schaltfläche in der Symbolleiste geklickt haben, und speichert sie nur, wenn Sie ein Projekt wählen oder erstellen;',

            'nativeMessaging (optional): die Kommunikation mit der Begleit-App auf Ihrem Computer, für Ihre Projekte und das Terminal; wird erfragt, wenn Sie sie verbinden;',
            '<!-- firefox -->Zugriff auf devtab.dev (optional, in Firefox): das Senden Ihrer Lizenz an unseren Lizenzserver, wenn Sie Pro einschalten;<!-- /firefox -->',
            'Ersetzen der Seite für neue Tabs: Die Erweiterung zeigt ihre Startseite in jedem neuen Tab.',
          ],
        },
        {
          heading:
            'Chrome Web Store: Limited Use (eingeschränkte Nutzung)<!-- firefox -->. Firefox Add-ons: Datenerhebung<!-- /firefox -->',
          paragraphs: [
            'Die Verwendung von Informationen, die über die Berechtigungen der Erweiterung eingehen, entspricht der Chrome Web Store User Data Policy, einschließlich ihrer Limited-Use-Anforderungen. Wir verwenden solche Informationen nur, um die oben beschriebenen Funktionen bereitzustellen; wir verkaufen sie nicht, geben sie nicht an andere weiter, außer wenn es für diese Funktionen, aus Sicherheitsgründen oder von Rechts wegen nötig ist, verwenden sie nicht für Werbung und nicht, um die Kreditwürdigkeit zu beurteilen oder für Kredite. Kein Mensch liest sie.',
            '<!-- firefox -->Die Version für Firefox erklärt gegenüber Mozilla, dass sie keine Daten über Sie benötigt. Die einzige Art, die sie senden kann, nennt Mozilla Authentifizierungsinformationen: Ihre Pro-Lizenz, und nur, wenn Sie Pro einschalten und es erlauben, sobald Firefox fragt.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'Die Begleit-App',
          paragraphs: [
            'Die Begleit-App läuft auf Ihrem Computer und spricht nur mit der Erweiterung, über das Native Messaging <!-- until-firefox -->von Chrome<!-- /until-firefox --><!-- firefox -->des Browsers<!-- /firefox -->. Sie sendet uns nichts über Sie oder Ihre Projekte: Wenn Sie pushen oder fetchen, spricht Ihr eigenes git mit Ihrem Remote, wie git es immer tut.',
            'Einmal am Tag fragt die Begleit-App bei releases.giglabo.com nach, oder bei GitHub, wenn von dort keine Antwort kommt, ob es eine neuere Version der Begleit-App gibt, und lädt sie gegebenenfalls herunter. Die Anfrage enthält keine Angaben über Sie, Ihre Projekte oder Ihren Computer: weder Version noch System, Installationsnummer, Cookie oder Token; diese Dienste sehen die IP-Adresse Ihres Computers und den Zeitpunkt der Anfrage. Mit devtab update mode off schalten Sie das aus. Versionen vor 0.2.0 fragen nicht nach.',
            'Sie öffnet nur die Repositories, die Sie hinzufügen, und die Dateien, die Sie selbst mit ihr öffnen, und ändert Dateien nur dort, wo Sie das Schreiben erlauben. Der lokale Verlauf Ihrer Dateien und die Kopien, die sie vor einer Änderung anlegt, bleiben in ihrem Ordner auf Ihrem Computer.',
            'Das Terminal ist ausgeschaltet, bis Sie es erlauben. Dann kann die Erweiterung Shells auf Ihrem Computer öffnen: Sie gibt weiter, was Sie im Terminal eingeben, und zeigt, was die Programme ausgeben. Die Begleit-App hält die letzte Ausgabe jeder Sitzung im Arbeitsspeicher, damit ein geschlossener Tab sie wieder anzeigen kann. Nichts davon wird an uns gesendet.',
          ],
          items: [],
        },
        {
          heading: 'Ihr Konto auf dieser Website',
          paragraphs: [
            'Ein Konto brauchen Sie nur für Pro: für die kostenlose Testphase und um einen Kauf zu verwalten. Wenn Sie ohne Anmeldung kaufen, eröffnen wir eines für die E-Mail-Adresse, mit der Sie bezahlen. Dafür speichern wir:',
          ],
          items: [
            'Ihre E-Mail-Adresse und die Art Ihrer Anmeldung; bei Google den Namen und die Adresse, die Google weitergibt;',
            'wann das Konto erstellt wurde und wann Sie sich zuletzt angemeldet haben;',
            'Ihre Anmeldesitzungen, mit der IP-Adresse und dem Browser, von denen sie kamen, und ein Protokoll der Anmeldeereignisse, das unser Anmeldedienst führt.',
          ],
        },
        {
          heading: 'Käufe',
          paragraphs: [
            'Pro wird über Link verkauft, einen Dienst von Stripe, der die Zahlungen abwickelt. Ihre Kartendaten, Rechnungsadresse und Ihr Land bleiben bei Stripe, nie bei uns. Wir senden Stripe nur eine Zufallszahl für den Bezahlvorgang, den von Ihnen gewählten Preis, die Sprache des Bezahlvorgangs, die Adressen, zu denen Sie auf unsere Website zurückgeleitet werden, und, wenn Sie angemeldet sind, die E-Mail-Adresse Ihres Kontos. Alles andere geben Sie selbst bei Stripe ein.',
            'Von Stripe speichern wir die Kundennummer, die Ihr Konto mit Ihren Zahlungen verbindet, damit Sie das Abonnement verwalten können, und die Zahlungsereignisse, die Ihre E-Mail-Adresse enthalten, 90 Tage lang.',
          ],
          items: [],
        },
        {
          heading: 'Lizenzen',
          paragraphs: [
            'Zu jeder Lizenz speichern wir ihre Nummer und wem sie gehört, die Zufallszahlen der damit aktivierten Installationen und wann jede aktiviert und zuletzt geprüft wurde. Wir speichern nichts darüber, wie Sie die Tools nutzen. Lizenzschlüssel werden nur als Hashes gespeichert. Unser Lizenzserver speichert keine IP-Adressen; er hält sie einige Minuten im Arbeitsspeicher, um zu begrenzen, wie oft eine Adresse ihn aufrufen kann.',
            'Für eine kostenlose Testphase speichern wir außerdem einen Hash der E-Mail-Adresse, aus dem sich die Adresse nicht auslesen lässt, damit jede Adresse nur eine Testphase bekommt. Er bleibt bestehen, wenn das Konto gelöscht wird.',
          ],
          items: [],
        },
        {
          heading: 'E-Mails',
          paragraphs: [
            'Wir senden E-Mails, die Sie brauchen: zur Anmeldung oder um ein Passwort festzulegen, nach einem Kauf und zu Ihrem Abonnement oder Ihrer Testphase. Sie laufen über unseren Mail-Dienst.',
          ],
          items: [],
        },
        {
          heading: 'Rückmeldung nach dem Entfernen der Erweiterung',
          paragraphs: [
            'Wenn Sie die Erweiterung entfernen, öffnet <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->der Browser<!-- /firefox --> eine Seite dieser Website. Ihre Adresse enthält die Versionsnummer der Erweiterung und Ihr Betriebssystem (macOS, Windows, Linux oder ChromeOS) und sonst nichts über Sie oder Ihre Installation.<!-- firefox --> Aus Firefox enthält sie keines von beiden, deshalb sendet das Formular auf dieser Seite sie nicht mit.<!-- /firefox -->',
            'Auf dieser Seite können Sie einige Fragen dazu beantworten, warum Sie sie entfernt haben; alle sind freiwillig. Wenn Sie das Formular senden, gehen Ihre Antworten, Ihr Kommentar, die E-Mail-Adresse, die Sie angeben können, die Sprache der Seite, die Version der Erweiterung, Ihr Betriebssystem, Name und Version Ihres Browsers, Ihre IP-Adresse und der Zeitpunkt per E-Mail über unseren Maildienst an die Menschen, die DevTab.Dev machen. Wir verwenden sie nur, um zu erfahren, was nicht funktioniert hat, und, wenn Sie eine Adresse angegeben haben, um Ihnen zu antworten; die Adresse kommt in keine Mailingliste.',
            'Bevor das Formular gesendet wird, prüft Cloudflare Turnstile, dass Sie kein Bot sind. Es läuft in einem Frame von Cloudflare auf dieser Seite, und unser Server bestätigt seine Antwort bei Cloudflare und übermittelt dabei Ihre IP-Adresse.',
            'Wir speichern die Antworten nicht in unserer Datenbank: Es gibt sie nur als die E-Mails, die das Team erhält. Das Protokoll unseres Servers behält nur eine Nummer der Anfrage und wie viele E-Mails gesendet wurden. Für diese E-Mails ist noch keine Aufbewahrungsfrist festgelegt; um Ihre löschen zu lassen, schreiben Sie an {email}.',
          ],
          items: [],
        },
        {
          heading: 'Analyse und Cookies',
          paragraphs: [
            'Diese Website kann Google Analytics 4, das über Google Tag Manager geladen werden kann, verwenden, um Besuche zu zählen. Solange Sie die Analyse nicht zulassen, erhält es nur Pings ohne Cookies und ohne Kennung. Besucher in der EU werden zuerst gefragt; um zu wissen, ob Sie dazugehören, fragt die Website unseren eigenen Server, der nur mit Ja oder Nein antwortet. Die Cookie-Richtlinie listet jedes Cookie und jeden gespeicherten Wert auf, und dort können Sie Ihre Auswahl ändern.',
            'Unsere eigene Zählung der Besuche. Ohne Cookies zählt diese Website auf ihrem eigenen Server auch, wie ihre Seiten genutzt werden: welche Version der Startseite gezeigt wurde, wie weit eine Seite gelesen wurde, welche ihrer Teile erreicht wurden, ob der Film gestartet wurde und welche Schaltfläche <!-- until-firefox -->zum Chrome Web Store<!-- /until-firefox --><!-- firefox -->zu einem Store für Erweiterungen<!-- /firefox --> gedrückt wurde. Jedes solche Ereignis nennt nur das, die Seite und ihre Sprache, die Website, von der der Link kam (ihren Namen, nicht die Adresse), die im Link genannte Kampagne, das Land und ob das Gerät ein Telefon, ein Tablet oder ein Computer ist. Nur der Aufruf der Seite, die sich nach dem Entfernen der Erweiterung öffnet, nennt auch Ihr Betriebssystem, aus der Adresse dieser Seite<!-- firefox -->, und nicht, wenn Sie von Firefox kommen<!-- /firefox -->. Ein Ereignis enthält keine IP-Adresse, kein Cookie und keine Kennung und lässt sich weder mit Ihnen noch mit Ihren anderen Besuchen verknüpfen. Diese Ereignisse werden 30 Tage in den Protokollen unseres Servers aufbewahrt. Damit Sie bei jedem Besuch dieselbe Version der Startseite sehen, merkt sich Ihr Browser, welche es war (devtab-hero, im lokalen Speicher); die Kampagne des Links, über den Sie gekommen sind, wird bis zum Schließen des Tabs gemerkt (devtab-visit, im Sitzungsspeicher).',
            'Scratch-Dateien auf dieser Website. Die Scratch-Seite speichert die Scratch-Dateien, die Sie dort schreiben, im Speicher Ihres Browsers für diese Website, auf Ihrem Gerät; sie werden weder an uns noch an jemand anderen gesendet. Diese Seite lädt weder Analyse noch Skripte einer anderen Website. Löschen Sie sie auf dieser Seite oder indem Sie die Daten dieser Website in Ihrem Browser löschen.',
          ],
          items: [],
        },
        {
          heading: 'Warum wir Ihre Daten verwenden dürfen',
          paragraphs: ['Nach der DSGVO stützen wir uns auf:'],
          items: [
            'die Erfüllung unseres Vertrags mit Ihnen: Ihr Konto, Käufe, Lizenzen und die dafür nötigen E-Mails;',
            'Ihre Einwilligung: die Analyse, die Sie jederzeit widerrufen können;',
            'unsere berechtigten Interessen: die Dienste sicher zu halten, Missbrauch zu begrenzen und ohne Kennungen zu zählen, wie diese Website genutzt wird;',
            'rechtliche Pflichten: Aufzeichnungen über Käufe so lange aufzubewahren, wie das Steuerrecht es verlangt.',
          ],
        },
        {
          heading: 'Wer die Daten sonst verarbeitet',
          paragraphs: ['Wir nutzen diese Dienste, jeden nur für seinen Teil:'],
          items: [
            'Supabase: unsere Datenbank und die Anmeldung;',
            'Google: die Anmeldung mit Google, wenn Sie sie wählen, und Google Analytics und Google Tag Manager, wenn Sie sie zulassen;',
            'Stripe (und Link, wo Stripe das Abonnement verkauft): Zahlungen;',
            'Cloudflare: die Prüfung, dass Sie kein Bot sind (Turnstile), im Formular nach dem Entfernen der Erweiterung;',
            'unser Hosting-Anbieter, unser Maildienst und verschlüsselte Backups.',
          ],
        },
        {
          heading: 'Wie lange wir sie speichern',
          paragraphs: [
            'Ihr Konto und Ihre Lizenzen, solange Sie das Konto behalten; Zahlungsereignisse, 90 Tage; Aufzeichnungen über Käufe, so lange, wie das Gesetz es verlangt; die E-Mails mit Rückmeldungen nach dem Entfernen der Erweiterung, noch ohne festgelegte Frist. Was die Erweiterung und die Begleit-App speichern, bleibt auf Ihrem Computer, bis Sie es löschen.',
          ],
          items: [],
        },
        {
          heading: 'Ihre Rechte',
          paragraphs: [
            'Sie können von uns eine Kopie Ihrer Daten verlangen, sie berichtigen oder löschen lassen, ihrer Verwendung widersprechen oder sie einschränken lassen und sie in einem übertragbaren Format erhalten; eine Einwilligung können Sie jederzeit widerrufen. Um Ihr Konto und seine Daten zu löschen, schreiben Sie von der Adresse des Kontos an {email}: Wir löschen sie innerhalb von 30 Tagen, außer den Kaufbelegen, die wir von Gesetzes wegen aufbewahren müssen, und dem Hash, den eine kostenlose Testphase hinterlässt. Was die Erweiterung und die Begleit-App auf Ihrem Computer speichern, können Sie selbst löschen, in deren Einstellungen oder indem Sie sie entfernen. Sie können sich auch bei einer Datenschutzbehörde beschweren.',
          ],
          items: [],
        },
        {
          heading: 'Sicherheit',
          paragraphs: [
            'Alles, was wir austauschen, läuft über HTTPS. Wir erfassen so wenig wie möglich, verkaufen nichts und geben Daten an keinen Werbetreibenden und keinen Datenhändler weiter.',
          ],
          items: [],
        },
        {
          heading: 'Kinder',
          paragraphs: [
            'DevTab.Dev ist ein Werkzeug für Softwareentwickler und richtet sich nicht an Kinder unter 16 Jahren. Wir erfassen wissentlich keine Daten von ihnen; wenn Sie glauben, dass ein Kind uns Daten gegeben hat, schreiben Sie an {email}, und wir löschen sie.',
          ],
          items: [],
        },
        {
          heading: 'Änderungen dieser Erklärung',
          paragraphs: [
            'Wir können diese Erklärung aktualisieren; das Datum oben sagt, wann sie zuletzt geändert wurde. Diese Erklärung ist auf Englisch verfasst; die Übersetzungen dienen Ihrer Bequemlichkeit, und der englische Text hat Vorrang.',
          ],
          items: [],
        },
      ],
    },
    cookies: {
      title: 'Cookie-Richtlinie',
      description: 'Welche Cookies und gespeicherten Daten diese Website verwendet und wie Sie auswählen können.',
      heading: 'Cookie-Richtlinie',
      updated: 'Zuletzt aktualisiert: Dezember 2026',
      intro:
        'Diese Seite erklärt, welche Cookies und ähnlichen gespeicherten Daten diese Website verwendet, wozu sie dienen und wie Sie wählen können, was Sie zulassen.',
      whatTitle: 'Was sind Cookies?',
      whatText:
        'Cookies sind kleine Dateien, die eine Website in Ihrem Browser ablegt. Diese Website speichert außerdem einige Werte im lokalen Speicher Ihres Browsers, der für Sie genauso funktioniert, deshalb zählt diese Seite sie mit.',
      categoriesTitle: 'Die Kategorien',
      categories: {
        essential:
          'Erforderlich, damit die Website funktioniert: Anmelden, Kaufen und das Merken Ihrer Auswahl hier, etwa des Designs und dieser Einwilligung. Sie lassen sich nicht abschalten und werden nur gesetzt, wenn Sie nutzen, was sie braucht.',
        analytics:
          'Lassen uns Besuche zählen und sehen, welche Seiten gelesen werden, damit wir die Website verbessern können. Wir verwenden Google Analytics 4, das über Google Tag Manager geladen werden kann. Solange Sie sie nicht zulassen, erhält es nur Pings ohne Cookies und ohne Kennung.',
        marketing:
          'Würden Partnern erlauben, Ihnen passende Werbung zu zeigen. Diese Website zeigt keine Werbung und setzt derzeit keine solchen Cookies.',
        personalization:
          'Würden der Website erlauben, sich mehr von Ihren Einstellungen zu merken. Diese Website setzt derzeit keine solchen Cookies.',
      },
      listTitle: 'Was wir speichern',
      tableName: 'Name',
      tablePurpose: 'Zweck',
      tableDuration: 'Dauer',
      tableCategory: 'Kategorie',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Ihre Auswahl auf dieser Seite oder im Banner (lokaler Speicher)',
          duration: 'Bis Sie ihn löschen',
          category: 'Notwendig',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'Das Design, das Sie in der Kopfzeile gewählt haben (lokaler Speicher)',
          duration: 'Bis Sie ihn löschen',
          category: 'Notwendig',
        },
        codeFont: {
          name: 'devtab-code-font',
          purpose: 'Die Code-Schrift und -Größe, die Sie in der Kopfzeile gewählt haben (lokaler Speicher)',
          duration: 'Bis Sie ihn löschen',
          category: 'Notwendig',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Hält Sie in Ihrem Konto angemeldet',
          duration: 'Bis Sie sich abmelden',
          category: 'Notwendig',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose:
            'Schließt die Anmeldung oder das Festlegen eines neuen Passworts über die von uns gesendete E-Mail ab',
          duration: '1 Stunde',
          category: 'Notwendig',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Zeigt Ihren Lizenzschlüssel nach dem Kauf ohne Konto',
          duration: '1 Tag',
          category: 'Notwendig',
        },
        hero: {
          name: 'devtab-hero, devtab-visit',
          purpose:
            'Welche Version der Startseite Ihnen gezeigt wird, damit sie gleich bleibt (lokaler Speicher), und die Kampagne des Links, über den Sie gekommen sind (Sitzungsspeicher); keine Kennung, niemals ein Cookie',
          duration: 'Bis Sie ihn löschen; devtab-visit bis Sie den Tab schließen',
          category: 'Analyse',
        },
        scratches: {
          name: 'devtab-scratches',
          purpose:
            'Die Scratch-Dateien, die Sie auf der Scratch-Seite behalten (IndexedDB); werden nirgendwohin gesendet',
          duration: 'Bis Sie sie löschen',
          category: 'Notwendig',
        },
        turnstile: {
          name: 'Cloudflare Turnstile',
          purpose:
            'Prüft vor dem Senden des Formulars nach dem Entfernen der Erweiterung, dass Sie kein Bot sind; läuft in einem Frame von challenges.cloudflare.com, und diese Website setzt dafür kein Cookie. Was Cloudflare in diesem Frame speichert, regelt die Datenschutzerklärung von Cloudflare',
          duration: 'Von Cloudflare festgelegt',
          category: 'Notwendig',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (auch über Google Tag Manager): unterscheidet Besuche, nur wenn Sie Analyse zulassen',
          duration: '2 Jahre',
          category: 'Analyse',
        },
      },
      manageTitle: 'Ihre Auswahl',
      manageText:
        'Ändern Sie hier jederzeit, was Sie zulassen. Cookies und gespeicherte Daten können Sie außerdem in den Einstellungen Ihres Browsers löschen.',
      manageNone: 'Diese Website verwendet weder Analyse noch Werbung: Es gibt nichts auszuwählen.',
      manageNoScript: 'Die Auswahl braucht JavaScript, das in diesem Browser ausgeschaltet ist.',
      contactTitle: 'Fragen',
      contactText: 'Wenn Sie eine Frage zu Cookies auf dieser Website haben, schreiben Sie uns.',
    },
    /**
     * The scratches page, /scratches/ (src/pages/[...locale]/scratches/index.astro; docs/pages.md, "Scratches"): the
     * extension's scratches in the page, kept in this browser only. `size`: {size} megabytes, one decimal; `facts`:
     * {count} scratches, {chars} characters, {languages} the editor's languages (their own names). The scratches' own
     * words are the extension's, in the page's language.
     */
    scratches: {
      title: 'Notizblock für Code und Notizen im Browser',
      description:
        'Schnelle Scratch-Dateien für Code und Notizen im Browser: Syntaxhervorhebung, automatisch gespeichert, als Datei ladbar. Nichts wird gesendet, kein Konto.',
      nav: 'Scratch-Dateien',
      heading: 'Scratch-Dateien',
      lead: 'Scratch-Dateien für Code und Notizen, direkt auf dieser Seite: dieselben Scratch-Dateien wie in der DevTab.Dev-Erweiterung, mit deren Editor. Legen Sie eine in einer Sprache an, tippen Sie, und sie wird laufend gespeichert.',
      privacyTitle: 'Sie bleiben in diesem Browser.',
      privacy:
        'Ihre Scratch-Dateien liegen im Speicher dieses Browsers für diese Website, auf Ihrem Gerät. Sie werden weder an uns noch an jemand anderen gesendet, und diese Seite lädt weder Analyse noch Skripte einer anderen Website. Wenn Sie die Daten dieser Website in Ihrem Browser löschen, sind sie weg: Laden Sie eine Scratch-Datei herunter, um eine Kopie zu behalten.',
      boxHeading: 'Ihre Scratch-Dateien',
      open: 'Scratch-Dateien öffnen',
      size: 'Beim Öffnen einer Scratch-Datei wird der Editor einmal heruntergeladen: {size} MB. Ihr Browser behält ihn für Ihren nächsten Besuch.',
      loading: 'Scratch-Dateien werden geladen…',
      failed: 'Die Scratch-Dateien konnten nicht geladen werden. Die Erweiterung hat dieselben Scratch-Dateien.',
      unsupported:
        'Dieser Browser kann den Editor nicht ausführen: Er braucht WebAssembly und WebGL 2. Die Erweiterung hat dieselben Scratch-Dateien.',
      noScript: 'Scratch-Dateien brauchen JavaScript, das in diesem Browser ausgeschaltet ist.',
      howTitle: 'So funktioniert es',
      how: [
        'Neue Scratch-Datei fragt nach einer Sprache; die Datei öffnet sich sofort und trägt den Namen der Sprache.',
        'Sie speichert sich kurz nach dem Tippen, beim Verlassen und mit ⌘S oder Ctrl+S selbst.',
        'In ihrer Leiste können Sie sie umbenennen, die Sprache ändern, als Datei herunterladen oder löschen.',
        'Öffnen Sie diese Seite in einem zweiten Tab, und sie folgt den Änderungen, die Sie im ersten machen.',
      ],
      factsTitle: 'Was eine Scratch-Datei aufnehmen kann',
      facts:
        'Bis zu {count} Scratch-Dateien mit jeweils bis zu {chars} Zeichen. Syntaxhervorhebung für {languages}; alles andere ist Klartext.',
      extensionTitle: 'In der Erweiterung',
      extension:
        'Die Erweiterung hat dieselben Scratch-Dateien in jedem neuen Tab, offline. Mit ihrer Begleit-App liegen sie außerdem als Dateien auf Ihrem Computer, und die Synchronisierung des Browsers selbst (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->) kann sie auf Ihre anderen Computer bringen. Die Scratch-Dateien dieser Seite und die der Erweiterung werden vorerst getrennt aufbewahrt.',
      licences: 'Lizenzen von Drittanbietern für den Code des Editors',
    },
    firefox: {
      title: 'Neuer Tab für Firefox mit Terminal und Git',
      description:
        'DevTab.Dev für Firefox: Terminal, Ihre Git-Projekte und 40+ Offline-Entwicklertools in jedem neuen Tab. So richten Sie es ein, das ist anders als in Chrome.',
      nav: 'DevTab.Dev für Firefox',
      heading: 'Ein neuer Tab für Firefox mit Terminal, Git und 40+ Tools',
      lead: 'DevTab.Dev macht aus dem neuen Tab in Firefox einen Arbeitsplatz für Entwickler: Ihre eigene Shell, die Änderungen in Ihren Git-Projekten und Tools, die offline funktionieren. Die Funktionen sind dieselben wie in Chrome, bis auf die wenigen Unterschiede unten.',
      button: 'Zu Firefox hinzufügen',
      needs: 'Kostenlos. Firefox 153 oder neuer unter macOS, Linux oder Windows.',
      setUpTitle: 'Einrichten',
      setUp: [
        {
          title: 'Erweiterung hinzufügen',
          body: 'Fügen Sie sie über Firefox Add-ons hinzu und öffnen Sie einen neuen Tab. Firefox fragt einmal, ob die Seite für neue Tabs beibehalten werden soll: Behalten Sie sie. Die Tools funktionieren sofort.',
        },
        {
          title: 'Begleit-App für Terminal und Projekte installieren',
          body: 'Sie ist ein kostenloses Programm für macOS und Linux und eine Vorschau für Windows. Starten Sie Firefox einmal, bevor Sie sie installieren. Für Firefox muss es Version 0.3.0 oder neuer sein: Wenn Sie eine ältere haben, aktualisieren Sie sie und führen Sie devtab init aus.',
          link: 'Begleit-App installieren',
        },
        {
          title: 'Verbinden',
          body: 'Öffnen Sie Projekte und klicken Sie auf Begleit-App verbinden. Firefox fragt einmal, ob DevTab.Dev mit ihr kommunizieren darf. Wenn Sie DevTab.Dev auch in einem anderen Browser nutzen, wählen Sie, ob Firefox eigene Projekte oder dieselben hat.',
          link: 'Erste Schritte',
        },
      ],
      haveTitle: 'Das bekommen Sie in Firefox',
      have: {
        terminal: {
          title: 'Ein Terminal',
          body: 'Ihre eigene Shell in einem Firefox-Tab: Führen Sie git, npm oder ssh aus und klicken Sie auf einen Pfad in der Ausgabe, um die Datei zu öffnen.',
          link: 'So funktioniert das Terminal',
        },
        projects: {
          title: 'Ihre Git-Projekte',
          body: 'Öffnen Sie ein Repository von Ihrem Computer: Lesen Sie den Diff, committen Sie die gewünschten Teile und sehen Sie sich Branches, Log und Blame an.',
          link: 'So funktionieren Projekte',
        },
        compare: {
          title: 'Zwei Texte nebeneinander',
          body: 'Vergleichen Sie zwei Dateien oder zwei Texte in einem richtigen Editor mit Syntaxhervorhebung und bearbeiten Sie beide Seiten.',
          link: 'Den Vergleich hier ausprobieren',
        },
        tools: {
          title: '40+ Tools, offline',
          body: 'Sie laufen in Firefox, was Sie einfügen, bleibt also auf Ihrem Computer. Darunter:',
          link: 'Alle Tools',
        },
      },
      differsTitle: 'Was anders ist als in Chrome',
      differs: [
        'Pro schalten Sie mit Ihrem Lizenzschlüssel ein. Diese Website kann in Firefox nicht mit einer Erweiterung sprechen, deshalb gibt es dort keine Verbindung über Ihr Konto. Firefox fragt Sie, bevor der Schlüssel an unseren Server geht.',
        'Scratch-Dateien können mit der Firefox-Synchronisierung auf Ihre anderen Computer gelangen, wenn Sie das einschalten: Dafür braucht es ein Mozilla-Konto, das Add-ons synchronisiert.',
        'DevTab.Dev läuft nicht in privaten Fenstern.',
        'Wenn Sie über ein Menü oder eine Schaltfläche einfügen, zeigt Firefox zuerst seine eigene Schaltfläche „Einfügen“. Das Tastenkürzel zum Einfügen funktioniert ohne sie.',
        'Eine Datei, die Sie in Code vergleichen von der Festplatte geöffnet haben, wird als Download gespeichert. Dateien Ihrer Projekte werden über die Begleit-App an Ort und Stelle gespeichert.',
        'Die Kacheln der Startseite zeigen Buchstaben statt Website-Icons, und das Farbtool hat keine Pipette: Firefox bietet Erweiterungen beides nicht.',
      ],
      reachTitle: 'Welches Firefox die Begleit-App erreicht',
      reach:
        'Die Tools, der Vergleich und die Scratch-Dateien funktionieren in jedem Firefox. Terminal und Projekte hängen davon ab, woher Ihr Firefox stammt:',
      reachFrom: 'Ihr Firefox',
      reachWorks: 'Terminal und Projekte',
      reachRows: [
        {
          from: 'Installationsprogramm von Mozilla, unter macOS und Windows',
          works: 'Ja',
        },
        {
          from: 'Ein deb- oder rpm-Paket unter Linux',
          works: 'Ja',
        },
        {
          from: 'Das Snap, das mit Ubuntu kommt',
          works: 'Ja. Ubuntu fragt einmal, ob Firefox sie starten darf: Wählen Sie Erlauben',
        },
        {
          from: 'Flatpak',
          works: 'Nein',
        },
        {
          from: 'Microsoft Store',
          works: 'Nein. Verwenden Sie das Installationsprogramm von Mozilla',
        },
      ],
      reachLink: 'Wenn Firefox die Begleit-App nicht findet',
      privacyTitle: 'Was Firefox verlässt',
      privacy:
        'Nichts, was Sie in den Tools eingeben, einfügen oder öffnen, und die Erweiterung enthält keine Analyse. Sie kontaktiert nur devtab.dev: für die Liste der Pro-Tarife und mit Ihrer Lizenz, wenn Sie Pro einschalten. Mit der Begleit-App spricht sie auf Ihrem Computer, nicht über das Netzwerk.',
      privacyLink: 'Was auf Ihrem Computer bleibt, vollständig',
      questionsTitle: 'Fragen',
      questions: [
        {
          q: 'Wie bekomme ich die eigene Neuer-Tab-Seite von Firefox zurück?',
          a: 'Öffnen Sie about:addons und deaktivieren oder entfernen Sie DevTab.Dev. Firefox zeigt dann wieder seine eigene Seite.',
        },
        {
          q: 'Kann ich es in Chrome und Firefox nebeneinander nutzen?',
          a: 'Ja. Jeder Browser hat seine eigenen Projekte, Scratch-Dateien und Einstellungen, und eine Begleit-App bedient beide.',
        },
        {
          q: 'Brauche ich eine zweite Pro-Lizenz für Firefox?',
          a: 'Nein. Eine Lizenz gilt in drei Browsern gleichzeitig, und Firefox zählt als einer davon. Geben Sie denselben Schlüssel in der Erweiterung auf der Seite Pro ein.',
        },
        {
          q: 'Funktioniert es in Firefox für Android?',
          a: 'Nein. DevTab.Dev ist für Firefox auf dem Computer.',
        },
      ],
      endTitle: 'Öffnen Sie einen neuen Tab und probieren Sie es aus',
      endBody: 'Kostenlos, kein Konto nötig.',
    },
  },
  legal: {
    label: 'Rechtliches',
    related: 'Auch lesenswert',
  },
  consent: {
    label: 'Cookie-Einstellungen',
    title: 'Cookie-Einstellungen',
    text: 'Wir verwenden Cookies, um zu sehen, wie die Website genutzt wird, und sie zu verbessern. Wählen Sie, welche Sie zulassen.',
    acceptAll: 'Alle akzeptieren',
    rejectAll: 'Alle ablehnen',
    customise: 'Anpassen',
    save: 'Meine Auswahl speichern',
    saved: 'Ihre Auswahl wurde gespeichert.',
    policy: 'Cookie-Richtlinie',
    settings: 'Cookie-Einstellungen',
    alwaysActive: 'Immer aktiv',
    categories: {
      essential: {
        name: 'Notwendig',
        description: 'Erforderlich, damit die Website funktioniert. Sie lassen sich nicht abschalten.',
      },
      analytics: { name: 'Analyse', description: 'Helfen uns zu sehen, wie Besucher die Website nutzen.' },
      marketing: { name: 'Marketing', description: 'Würden für passende Werbung verwendet. Derzeit keine.' },
      personalization: {
        name: 'Personalisierung',
        description: 'Würden sich mehr von Ihren Einstellungen merken. Derzeit keine.',
      },
    },
  },
  // Working translation (landing-copy), awaiting the owner.
  landing: {
    nav: {
      label: 'Hauptmenü',
      menu: 'Menü',
      features: 'Funktionen',
      how: 'So funktioniert es',
      review: 'Review',
      pro: 'Pro',
      getExtension: 'Zu Chrome hinzufügen',
    },
    hero: {
      badge: 'Chrome-Erweiterung',
      badgeFirefox: 'Für Chrome, Edge und Firefox',
      badgeNote: 'frühe Vorschau',
      title1: 'Entwickler-Tools',
      title2: 'in jedem neuen Tab,',
      title3: 'auch offline.',
      sub: 'JSON, JWT, Base64, Hashes, reguläre Ausdrücke, Diffs und Dutzende weitere Tools öffnen sich mit dem Tab. Vergleichen Sie Code in einem echten Editor und prüfen Sie die Änderungen, die Ihre Coding-Agenten in Ihren lokalen Repositories vorgenommen haben.',
      ctaPrimary: 'Zu Chrome hinzufügen',
      ctaSecondary: 'Tools ansehen',
      imageAlt: 'Das Terminal in einem Chrome-Tab, darüber das geöffnete JWT-Tool',
      stats: [
        { value: '40+', label: 'Tools' },
        { value: '6', label: 'Sprachen' },
        { value: '0', label: 'Server nötig' },
      ],
    },
    /**
     * The hero's variants on the home pages that run its experiment (src/lib/heroExperiment.ts; English only, the
     * other languages show `hero`): two lines of the title, the second in the accent, and the line under it. Drafts
     * awaiting the owner.
     */
    heroVariants: {
      'projects-git-terminal': {
        title1: 'Ihre lokalen Projekte,',
        title2: 'Git und ein Terminal –',
        title3: 'in Ihrem Browser.',
        sub: 'Wenn Ihr Coding-Agent fertig ist, prüfen Sie, was er geändert hat, korrigieren Sie eine Zeile, führen Sie die Tests aus und committen Sie – an den Dateien auf Ihrer Festplatte, ohne eine IDE zu öffnen. Dazu 40+ Offline-Entwicklertools.',
      },
      projects: {
        title1: 'Ihre lokalen Projekte,',
        title2: 'direkt in Ihrem Browser.',
        sub: 'Prüfen Sie, was Ihr Coding-Agent geändert hat, korrigieren Sie eine Zeile, committen Sie und führen Sie die Tests in einem echten Terminal aus – ohne IDE. Dazu 40+ Offline-Entwicklertools.',
      },
      inside: {
        title1: 'Code, Git und ein Terminal –',
        title2: 'in Ihrem Browser.',
        sub: 'Für die Projekte auf Ihrer Festplatte: Diff, Commit, Branches, Git log und ein echtes Terminal. Öffnet sich mit jedem neuen Tab.',
      },
      actions: {
        title1: 'Prüfen. Committen. Ausführen.',
        title2: 'Im Browser.',
        sub: 'Code, Git und ein Terminal für Ihre lokalen Repos – ohne IDE.',
      },
      agent: {
        title1: 'Ihr Agent hat den Code geschrieben.',
        title2: 'Prüfen Sie ihn im Browser.',
        sub: 'Diff, Commit und ein echtes Terminal für die Projekte auf Ihrer Festplatte.',
      },
    },
    soon: 'Bald im Chrome Web Store',
    tools: {
      label: 'In der Erweiterung',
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
      all: 'Alle 40+ Tools ansehen',
    },
    features: {
      eyebrow: 'Funktionen',
      title1: 'Alles, wonach Entwickler greifen,',
      title2: 'nur einen Tab entfernt.',
      body: 'DevTab.Dev ersetzt die Seite für neue Tabs durch einen Arbeitsplatz für Entwickler: Offline-Tools, ein Editor zum Vergleichen von Code, Ihre lokalen Projekte und ein Terminal.',
      items: [
        {
          label: 'Offline',
          title: 'Funktioniert ohne Netz',
          body: 'Jedes Tool läuft im Browser. Nichts, was Sie eingeben, einfügen oder öffnen, wird irgendwohin gesendet.',
        },
        {
          label: 'Review',
          title: 'Sehen, was Ihre Agenten geändert haben',
          body: 'Mit der Begleit-App auf macOS, Linux oder Windows (Vorschau): die Änderungen in Ihren Repositories, Commits, Branches und der Verlauf jeder Datei.',
        },
        {
          label: 'Schnell',
          title: 'Öffnet sich mit dem Tab',
          body: 'Fügen Sie Text in den neuen Tab ein, und DevTab.Dev öffnet das passende Tool. Oder suchen Sie ein Tool und drücken Sie die Eingabetaste.',
        },
        {
          label: 'Privat',
          title: 'Kein Konto nötig',
          body: 'Alle 40+ Tools sind kostenlos und vollständig, ohne Konto. Pro bringt Verlauf, gespeicherte Optionen und mehr.',
        },
      ],
    },
    how: {
      eyebrow: 'So funktioniert es',
      title1: 'Drei Schritte',
      titleEm: 'zu einem ruhigeren',
      title2: 'Arbeitsablauf.',
      body: 'Installieren Sie die Erweiterung, öffnen Sie einen neuen Tab und verbinden Sie die Begleit-App, wenn Sie auch Ihre Projekte haben möchten.',
      steps: [
        {
          title: 'Erweiterung installieren',
          body: 'Fügen Sie sie über den Chrome Web Store<!-- firefox -->, Microsoft Edge Add-ons oder Firefox Add-ons<!-- /firefox --> hinzu. Sie verlangt keinen Zugriff auf die Websites, die Sie besuchen.',
          imageAlt: 'Der neue Tab nach der Installation: ein Tool suchen oder Text einfügen',
        },
        {
          title: 'Neuen Tab öffnen',
          body: 'Die Tools sind schon da. Suchen Sie eines, oder fügen Sie Text ein, und DevTab.Dev wählt das Tool aus.',
          imageAlt: 'Die Tools in einem neuen Tab',
        },
        {
          title: 'Prüfen, bevor Sie committen',
          body: 'Installieren Sie die Begleit-App auf macOS, Linux oder Windows (Vorschau) und sehen Sie die Änderungen in Ihren lokalen Repositories, bevor Sie committen.',
          imageAlt: 'Die Änderungen eines Projekts vor dem Commit prüfen',
        },
      ],
    },
    review: {
      eyebrow: 'Review',
      title1: 'Jede Änderung des Agenten,',
      title2: 'bevor Sie sie committen.',
      body: 'Projekte zeigt Ihre lokalen git-Repositories im Browser: die Dateien, was sich geändert hat, Commits, Branches und den Verlauf. Die Begleit-App liest sie auf Ihrem Computer; nichts verlässt ihn.',
      points: [
        'Diffs nebeneinander und untereinander in einem echten Editor',
        'Committen, pullen und Branches wechseln direkt im Browser',
        'Git-Log, Blame und der Verlauf beliebiger Zeilen',
      ],
      imageAlt: 'Zwei Versionen einer Datei nebeneinander',
    },
    compare: {
      eyebrow: 'Text Diff',
      title1: 'Code vergleichen',
      title2: 'im Browser.',
      body: 'Der Editor der Erweiterung, direkt auf seiner Seite: Fügen Sie zwei Versionen ein, sehen Sie jede Änderung nebeneinander und öffnen Sie ihn im ganzen Fenster. Nichts zu installieren; was Sie einfügen, bleibt in Ihrem Browser.',
      button: 'Text Diff öffnen',
      note: 'Kostenlos · ohne Installation · ohne Konto',
    },
    companion: {
      eyebrow: 'Begleit-App',
      title1: 'Ihre Projekte und ein Terminal,',
      title2: 'von Ihrem Computer.',
      body: 'Die Begleit-App ist ein kostenloses Programm, das der Erweiterung Ihre lokalen Repositories und ein Terminal gibt. Sie läuft auf Ihrem Computer und öffnet keinen Netzwerkport.',
      command: 'Unter macOS und Linux installiert ein einziger Befehl die Begleit-App und richtet sie ein:',
      preview: 'Vorschau',
      download: 'Herunterladen für {system}, {processor}',
      install: 'So wird sie installiert',
      checksums: 'Prüfsummen',
      version: 'Version {version}',
    },
    plans: {
      eyebrow: 'Pläne',
      title1: 'Kostenlos starten,',
      title2: 'Pro, wenn Sie mehr brauchen.',
      body: 'Jedes Tool bleibt kostenlos und vollständig. Pro merkt sich Ihre Arbeit und spart Ihnen Schritte. Die Preise stehen auf der Seite mit den Plänen.',
      freeName: 'Free',
      freeNote: 'Jedes Tool, ohne Zeitlimit',
      freeFeatures: ['Alle 40+ Tools, jede Funktion vollständig', 'Code nebeneinander vergleichen', 'Kein Konto nötig'],
      proName: 'Pro',
      proBadge: 'Kostenlos testen',
      proNote: 'Ihre Arbeit bleibt erhalten',
      proFeatures: [
        'Tool-Verlauf und gespeicherte Optionen',
        'Editor-Profile für jedes Projekt',
        'Terminal-Sitzungen, die weiterlaufen',
      ],
      cta: 'Pläne ansehen',
    },
    cta: {
      eyebrow: 'Loslegen',
      title1: 'Lassen Sie den neuen Tab',
      titleEm: 'für Sie',
      title2: 'arbeiten.',
      body: 'Fügen Sie DevTab.Dev zu Chrome<!-- firefox -->, Edge oder Firefox<!-- /firefox --> hinzu und öffnen Sie einen neuen Tab.',
      soonBody: 'DevTab.Dev ist auf dem Weg in den Chrome Web Store.',
      button: 'Zu Chrome hinzufügen',
      note: 'Kostenlos, kein Konto nötig',
    },
    footer: {
      tagline: 'Entwickler-Tools in jedem neuen Tab.',
      status: 'Alle Tools funktionieren offline',
      product: 'Produkt',
      install: 'Installieren',
      account: 'Konto',
      openSource: 'Open Source',
      repoExtension: 'Erweiterung',
      companion: 'Begleit-App herunterladen',
      repoCompanion: 'Begleit-App',
      repoWebsite: 'Website',
      thirdParty: 'Lizenzen Dritter',
      fonts: 'Schriftlizenzen',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. Alle Rechte vorbehalten.',
    },
  },
  tools: {
    draft: 'Entwurf',
    draftNote: 'Diese Seite ist ein Entwurf: Ihr Text wartet auf Freigabe und kann sich ändern.',
    settingsTable: {
      setting: 'Einstellung',
      does: 'Was sie bewirkt',
      values: 'Werte',
      default: 'Standard',
    },
    on: 'Ein',
    off: 'Aus',
    machineDefault: 'Wie auf Ihrem Computer',
    range: '{min} bis {max}',
    textUpTo: 'Text, bis zu {max} Zeichen',
    listUpTo: 'Eine Liste mit bis zu {max}',
    limits: {
      MAX_INPUT: 'Eingabe: bis zu {value} Zeichen.',
      LIVE_INPUT: 'Ergebnis bei jeder Änderung: bis zu {value} Zeichen.',
      MAX_DEPTH: 'Verschachtelung: bis zu {value} Ebenen.',
      MAX_TOKEN: 'Token: bis zu {value} Zeichen.',
      LIVE_CHARS: 'Ergebnis bei jeder Änderung: bis zu {value} Zeichen.',
      LIVE_INPUT_CHARS: 'Ergebnis bei jeder Änderung: bis zu {value} Zeichen.',
      LIVE_BYTES: 'Ergebnis bei jeder Änderung: bis zu {value} Bytes.',
      LIVE_ENTRIES: 'Ergebnis bei jeder Änderung: eine Liste mit bis zu {value} Einträgen.',
      LIVE_TOTAL: 'Bei jeder Änderung erzeugt: bis zu {value} Zeichen insgesamt.',
      MAX_INPUT_CHARS: 'Eingabe: bis zu {value} Zeichen.',
      MAX_INPUT_BYTES: 'Eingabe: bis zu {value} Bytes.',
      MAX_TEXT: 'Text: bis zu {value} Zeichen.',
      MAX_TEXT_INPUT: 'Texteingabe: bis zu {value} Zeichen.',
      MAX_HEX_INPUT: 'Hex-Eingabe: bis zu {value} Zeichen.',
      MAX_PARSE_INPUT: 'Zu parsende Adresse: bis zu {value} Zeichen.',
      MAX_DOCUMENT: 'Dokument: bis zu {value} Zeichen.',
      MAX_SCHEMA: 'Schema: bis zu {value} Zeichen.',
      MAX_QUERY: 'Abfrage: bis zu {value} Zeichen.',
      MAX_PATTERN: 'Muster: bis zu {value} Zeichen.',
      MAX_NAME: 'Name: bis zu {value} Zeichen.',
      MAX_FIELD: 'Block, Adresse oder Bereich: bis zu {value} Zeichen.',
      MAX_LIST_CHARS: 'Liste: bis zu {value} Zeichen.',
      MAX_HASH_CHARS: 'Zu prüfender Hash: bis zu {value} Zeichen.',
      MAX_RESULT: 'Ergebnis einer Ersetzung: bis zu {value} Zeichen.',
      MAX_COPY: 'Kopie aller Werte oder aller Pfade: bis zu {value} Zeichen.',
      MAX_VISIBLE: 'Sichtbarer Text: die ersten {value} Zeichen.',
      MAX_FILE_BYTES: 'Datei: bis zu {value} Bytes.',
      MAX_TEXT_BYTES: 'Textdatei: bis zu {value} Bytes.',
      MAX_IMAGE_BYTES: 'Bilddatei: bis zu {value} Bytes.',
      MAX_SVG_BYTES: 'SVG-Datei: bis zu {value} Bytes.',
      MAX_OUTPUT: 'Ausgabe: bis zu {value} Bytes.',
      MAX_KEPT_INPUT: 'Verlauf: eine Eingabe von bis zu {value} Bytes wird gespeichert.',
      MAX_PASSWORD_BYTES: 'Passwort: bis zu {value} Bytes.',
      MAX_SALT_BYTES: 'Salt: bis zu {value} Bytes.',
      MAX_SECRET_BYTES: 'Geheimnis: bis zu {value} Bytes.',
      MAX_SHOWN_BYTES: 'In einer Zeile gezeigte Bytes: bis zu {value}; Kopieren übernimmt alle.',
      MAX_NESTING: 'Verschachtelung: bis zu {value} Ebenen.',
      MAX_PREVIEW_PIXELS: 'Vorschau: ein Bild mit bis zu {value} Pixeln.',
      MAX_SOURCE_PIXELS: 'Quellbild: bis zu {value} Pixel.',
      MAX_OUTPUT_PIXELS: 'Ergebnisbild: bis zu {value} Pixel.',
      MAX_SIDE: 'Zu lesendes Bild: eine längere Seite wird auf {value} Pixel verkleinert.',
      MAX_PNG_SIDE: 'PNG: bis zu {value} Pixel pro Seite.',
      MAX_FILES: 'Dateien gleichzeitig: bis zu {value}.',
      MAX_ZONES: 'Zeitzonen in der Liste: bis zu {value}.',
      MAX_ROWS: 'Tabelle: bis zu {value} Zeilen angezeigt.',
      MAX_TABLE_ROWS: 'Tabelle: bis zu {value} Zeilen angezeigt.',
      MAX_PARAM_ROWS: 'Angezeigte Abfrageparameter: bis zu {value}.',
      MAX_COPY_ROWS: 'Kopie einer ganzen Aufteilung: bis zu {value} Subnetze.',
      MAX_NODES: 'Werte, die in einem Schritt einer Abfrage ausgewählt werden: bis zu {value}.',
      MAX_REFERENCED: 'Referenzierte Schemas: bis zu {value}.',
      MAX_VIOLATIONS: 'Gefundene Verstöße: bis zu {value}.',
      MAX_ENUM: 'Ein enum: bis zu {value} verschiedene Werte.',
      MAX_KEYS: 'Gleichzeitig gelesene Schlüssel: bis zu {value}.',
      MAX_RSA_BITS: 'RSA-Schlüssel: bis zu {value} Bit.',
      MAX_WORDS: 'Wörter: bis zu {value}.',
      MAX_SENTENCES: 'Sätze: bis zu {value}.',
      MAX_PARAGRAPHS: 'Absätze: bis zu {value}.',
      MAX_DIGITS: 'Ziffern in einem Feld: bis zu {value}.',
      MIN_RADIX: 'Kleinste Basis: {value}.',
      MAX_RADIX: 'Größte Basis: {value}.',
      WORD_LIST_SIZE: 'Wortliste: {value} Wörter.',
      MAX_MATCHES: 'Gefundene Treffer: bis zu {value}.',
      MAX_ENTRIES: 'Liste: bis zu {value} Einträge.',
      MAX_COUNT: 'Kennungen gleichzeitig: bis zu {value}.',
      MAX_CERTIFICATES: 'Zertifikate in einer Eingabe: bis zu {value}.',
      MAX_BLOCKS: 'PEM-Blöcke, die in einem Text betrachtet werden: bis zu {value}.',
      TIMEOUT_MS: 'Laufzeit: bis zu {value} ms.',
      LONG_TIMEOUT_MS: 'Laufzeit bei längerem Lauf: bis zu {value} ms.',
      SETTLE_MS: 'Ein größerer Text wird {value} ms nach der letzten Änderung verarbeitet.',
      'LIMITS.maxLines': 'Text: bis zu {value} Zeilen.',
      'LIMITS.maxChars': 'Text: bis zu {value} Zeichen.',
      'LIMITS.liveLines': 'Ergebnis bei jeder Änderung: bis zu {value} Zeilen.',
      'LIMITS.liveChars': 'Ergebnis bei jeder Änderung: bis zu {value} Zeichen.',
    },
    offline:
      'Das Tool funktioniert offline. Nichts, was Sie eingeben, einfügen oder öffnen, wird irgendwohin gesendet.',
    historyKeeps: 'Mit Pro speichert der Verlauf: {records}',
    historyNever: 'Er speichert nie: {never}',
    newTab: 'Fügen Sie den Text in das Feld eines neuen Tabs ein: Erkennt DevTab.Dev ihn, öffnet es dieses Tool.',
    shortcut: 'Tastenkürzel: {keys}.',
    checked: 'Geprüft mit DevTab.Dev {version}.',
    video: 'Video: {title}, {seconds} s, ohne Ton.',
    videoPending: 'Das Video zu diesem Tool entsteht gerade. Die Schritte unten sagen, was es zeigen wird.',
    subtitles: 'Untertitel',
    play: 'Video abspielen',
    shot: 'Bild eines Schritts: {title}.',
    shotPending: 'Das Bild zu diesem Schritt entsteht gerade.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Brotkrümelnavigation',
      home: 'Startseite',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Formatierung & Validierung',
      encoding: 'Kodierung',
      converters: 'Konverter',
      security: 'Sicherheit & Krypto',
      text: 'Text',
      web: 'Web',
      'time-numbers': 'Zeit & Zahlen',
      generators: 'Generatoren',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Kategorie: {category}',
    allTools: 'Alle Tools',
    /**
     * The live tool on a tool page (docs/live-tools.md): its section's heading and note, the static example shown
     * until the tool is on the page (and without script), the labels of a worked example's input and result where the
     * tool's field has no name of its own, and the line with the store button under the tool.
     */
    live: {
      heading: 'Hier ausprobieren',
      note: 'Dasselbe Tool wie in der Erweiterung, direkt auf dieser Seite: Was Sie einfügen, bleibt in Ihrem Browser.',
      example: 'Beispiel',
      input: 'Eingabe',
      result: 'Ergebnis',
      loading: 'Tool wird geladen…',
      more: 'In jedem neuen Tab, offline, mit 40+ weiteren Tools. Kostenlos, ohne Konto.',
      licences: 'Lizenzen Dritter für den Code des Tools',
      expand: 'Vergrößern',
      expandHint: 'Das Tool im ganzen Fenster zeigen',
      collapse: 'Verkleinern',
      collapseHint: 'Zurück zur Seite (Esc)',
      fold: 'Ausblenden',
      foldHint: 'Das Tool zu einer schmalen Leiste einklappen: sein Inhalt bleibt',
      unfold: 'Einblenden',
      unfoldHint: 'Das Tool wieder zeigen',
    },
    compare: {
      lead: 'Links das Original, rechts der geänderte Text: dieselbe Vergleichsseite wie in der Erweiterung. Öffnen oder fügen Sie eigene Texte ein, oder klicken Sie auf den Stift über einer Seite, um sie zu bearbeiten – der Vergleich folgt beim Tippen.',
      open: 'Hier vergleichen',
      size: 'Lädt den Editor einmalig: {size} MB. Ihr Browser behält ihn für Ihren nächsten Besuch.',
      loading: 'Editor wird geladen…',
      failed: 'Der Editor wurde nicht geladen. Die Erweiterung hat denselben Vergleich.',
      unsupported:
        'Dieser Browser kann den Editor nicht ausführen: Er benötigt WebGL 2. Die Erweiterung hat denselben Vergleich.',
      licences: 'Lizenzen Dritter für den Code des Editors',
    },
    /** "In the guide" on a tool page: the guide's pages about the tool (src/lib/tools/guide.ts). */
    guide: {
      heading: 'Im Handbuch',
      topics: {
        tools: { title: 'Tools', reason: 'Wie Sie ein Tool öffnen, sein Verlauf und was kostenlos ist.' },
        privacy: {
          title: 'Datenschutz und Daten',
          reason: 'Was auf Ihrem Computer bleibt und was unseren Server erreicht.',
        },
        pro: { title: 'Pro', reason: 'Gemerkte Optionen und der Verlauf Ihrer Tools.' },
        projects: { title: 'Projekte', reason: 'Ihre Repositories, ihre Änderungen und Diffs, mit dem Companion.' },
      },
    },
    /** /tools/: the tool pages by category. */
    index: {
      names: { 'text-diff': 'Text Diff — Code vergleichen' },
      crumb: 'Tools',
      title: 'Entwickler-Tools nach Kategorie',
      description:
        'Die Tools von DevTab.Dev, Erweiterung für Chrome, Edge und Firefox, nach Kategorie: Formatierung, Kodierung, Konverter, Krypto, Text, Web, Zeit, Generatoren.',
      heading: 'Tools',
      lead: 'Jedes Tool mit eigener Seite, nach Kategorie: was es tut, seine Einstellungen und seine Grenzen, aus seinem Code gelesen.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    // Working translation of the English, awaiting the owner.
    nav: 'Doku',
    label: 'Dokumentation',
    menu: 'Seiten der Dokumentation',
    previous: 'Zurück',
    next: 'Weiter',
    support: 'Support',
    help: 'Hilfe',
    /** A film of the guide on its page, and the Video guide (src/lib/docs/films.ts): `steps` folds its captions as text. */
    film: {
      film: 'Video',
      next: 'Weiter',
      undo: 'So machen Sie es rückgängig',
      steps: 'Schritte in Worten',
      playFrom: 'Ab {time} abspielen',
      length: 'Länge',
      pro: 'Pro',
      sections: {
        install: 'Installation',
        start: 'Die Startseite',
        tools: 'Tools',
        projects: 'Projekte',
        files: 'Dateien und Editor',
        scratches: 'Scratch-Dateien',
        compare: 'Code vergleichen',
        git: 'Änderungen und Commits',
        log: 'Git log und Branches',
        history: 'Lokaler Verlauf',
        terminal: 'Terminal',
        settings: 'Einstellungen',
        pro: 'Pro',
      },
    },
  },
  notFound: {
    title: 'Seite nicht gefunden',
    description: 'Unter dieser Adresse gibt es keine Seite.',
    heading: 'Seite nicht gefunden',
    message: 'Unter dieser Adresse gibt es keine Seite.',
    home: 'Zur Startseite',
    tools: 'Alle Tools',
  },
} satisfies Messages;
