/**
 * German. Keys are English's (`messages/en.ts`), the strings are German.
 * A working translation of the working English texts (README.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import en, { type Messages } from './en.ts';

export default {
  language: { name: 'Deutsch' },
  site: {
    name: wordmark,
    skipToContent: 'Zum Inhalt springen',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'Auf dieser Seite',
    themeSystem: 'Design: wie im System. Zu hell wechseln',
    themeLight: 'Design: hell. Zu dunkel wechseln',
    themeDark: 'Design: dunkel. Zum System wechseln',
    languageSwitch: 'Sprache',
  },
  pages: {
    home: {
      title: wordmark,
      description: 'Eine Chrome-Erweiterung zum Vergleichen und Prüfen von Code.',
    },
    pro: {
      title: 'Pro-Tarife',
      description: 'Die Pro-Tarife und ihre Preise.',
      heading: 'Pro-Tarife',
      listLabel: 'Pro-Tarife',
      perMonth: 'pro Monat',
      perYear: 'pro Jahr',
      // English placeholder: awaits its working translation (D55).
      once: 'once',
      plusVat: '+ VAT',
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
      notOpen: 'Käufe sind noch nicht möglich.',
      trial: 'Testen Sie Pro {days} Tage kostenlos. Keine Karte nötig.',
      trialStart: 'Kostenlose Testphase starten',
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
      keyNote: 'Sie können stattdessen jederzeit Ihren Lizenzschlüssel in der Erweiterung eingeben.',
      plans: 'Tarife ansehen',
    },
    checkout: {
      title: 'Kasse',
      description: 'Kaufen Sie einen Tarif, mit oder ohne Konto.',
      heading: 'Kasse',
      membersLabel: 'Mitglieder',
      membersNote: 'Mindestens {count}. Sie können die Anzahl auf der Zahlungsseite und später ändern.',
      signedInAs: 'Sie kaufen als {email}: Die Lizenz geht an dieses Konto.',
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
      errorMembers: 'Wählen Sie {min} bis 1000 Mitglieder.',
      errorSignedOut: 'Sie sind nicht mehr angemeldet. Melden Sie sich erneut an, um zu kaufen.',
      errorGuestOff: 'Kaufen ohne Konto ist gerade nicht möglich. Melden Sie sich zum Kaufen an.',
      errorPayments: 'Die Zahlung konnte nicht gestartet werden. Versuchen Sie es später erneut.',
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
      expired: 'Dieser Kauf ist abgelaufen, bevor er bezahlt wurde.',
      done: 'Vielen Dank! Ihre Lizenz ist aktiv.',
      keyLabel: 'Ihr Lizenzschlüssel',
      keyNote:
        'Kopieren Sie ihn jetzt: Er wird nur einmal angezeigt. Sie können ihn statt des Verbindens in der Erweiterung eingeben.',
      keyHint: 'Ihr Lizenzschlüssel endet auf {hint}.',
      connect: 'Erweiterung verbinden',
      connectNote:
        'Verbinden Sie die Erweiterung in diesem Browser mit Ihrem Konto; dann braucht sie keinen Schlüssel.',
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
    terms: {
      title: 'Nutzungsbedingungen',
      description:
        'Die Bedingungen für die Nutzung der Erweiterung DevTab.Dev, ihrer Begleit-App und dieser Website: Tarife, Testphase, Lizenzen, Kündigung, Erstattung, Haftung.',
      heading: 'Nutzungsbedingungen',
      updated: 'Zuletzt aktualisiert: 1. Dezember 2026',
      intro:
        'Willkommen bei DevTab.Dev, bereitgestellt von {operator}. Mit der Installation oder Nutzung der Chrome-Erweiterung DevTab.Dev, ihrer Begleit-App oder dieser Website erklären Sie sich mit diesen Bedingungen einverstanden. Wenn Sie nicht einverstanden sind, nutzen Sie sie bitte nicht.',
      sections: [
        {
          heading: 'Was DevTab.Dev ist',
          paragraphs: ['DevTab.Dev ist eine Chrome-Erweiterung mit:'],
          items: [
            'Entwickler-Tools auf der Seite „Neuer Tab“, die offline in Ihrem Browser funktionieren;',
            'einer optionalen Begleit-App auf Ihrem Computer, die die Änderungen zeigt, die Coding-Agenten an Ihren Repositories vornehmen, zur Prüfung vor dem Commit;',
            'Pro, einem kostenpflichtigen Abonnement, das den Tools ein Gedächtnis gibt: ihren Verlauf und dessen Archiv, gespeicherte Optionen und automatisches Kopieren nach dem Erzeugen.',
          ],
        },
        {
          heading: 'Tarife und Preise',
          paragraphs: [
            'Jedes Tool ist kostenlos und funktioniert vollständig, ohne Konto. Pro ist ein Abonnement, das monatlich oder jährlich bezahlt wird; Team-Tarife werden pro Mitglied bezahlt.',
            'Die Tarifseite und die Kasse zeigen die aktuellen Preise, den Abrechnungszeitraum und die anfallenden Steuern. Der Preis, den Sie an der Kasse sehen, ist der Preis, den Sie zahlen.',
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
            'Zum Kaufen und Verwalten von Pro brauchen Sie ein Konto auf dieser Website; die Erweiterung selbst braucht keins. Wo es angeboten wird, können Sie ohne Konto kaufen; wir senden Ihnen dann per E-Mail einen Link, um eines zu öffnen.',
            'Halten Sie Ihre Anmeldedaten geheim: Sie sind dafür verantwortlich, was mit Ihrem Konto geschieht. Wir können ein Konto sperren oder schließen, das gegen diese Bedingungen verstößt.',
          ],
          items: [],
        },
        {
          heading: 'Lizenzschlüssel',
          paragraphs: [
            'Ein Kauf gibt Ihnen einen Lizenzschlüssel, der Pro in der Erweiterung freischaltet. Eine Lizenz funktioniert in einer begrenzten Anzahl von Browsern gleichzeitig; einen Browser können Sie in der Erweiterung oder in Ihrem Konto freigeben.',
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
            'Zahlungen werden von Stripe abgewickelt; wir sehen oder speichern Ihre Kartendaten nie. Die Kasse zeigt, wer Ihnen das Abonnement verkauft; wo Stripe es verkauft, gelten dessen Bedingungen für den Verkauf, die Belege und den Zahlungssupport.',
          ],
          items: [],
        },
        {
          heading: 'Verlängerung und Kündigung',
          paragraphs: [
            'Ein Abonnement verlängert sich am Ende jedes Zeitraums, bis Sie es kündigen. Sie können jederzeit in Ihrem Konto kündigen; Pro bleibt bis zum Ende des bezahlten Zeitraums aktiv.',
            'Wenn Pro endet, wird nichts gelöscht, was Sie in der Erweiterung gespeichert haben.',
          ],
          items: [],
        },
        {
          heading: 'Erstattungen',
          paragraphs: [
            'Pro sind digitale Inhalte, die sofort nach der Zahlung bereitgestellt werden. An der Kasse stimmen Sie zu, dass die Bereitstellung sofort beginnt, und bestätigen, dass Sie damit Ihr Widerrufsrecht verlieren (Richtlinie 2011/83/EU, Artikel 16 Buchstabe m; in Deutschland § 356(5) BGB). Zahlungen werden daher nach Beginn eines Zeitraums nicht erstattet.',
            'Ihre gesetzlichen Rechte bleiben unberührt, wenn Pro nicht wie beschrieben funktioniert. Schreiben Sie uns an {email}, und wir bringen es in Ordnung oder erstatten Ihnen den Betrag.',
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
      updated: 'Zuletzt aktualisiert: 1. Dezember 2026',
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
            'Die Erweiterung verlangt keinen Zugriff auf die Websites, die Sie besuchen. Wenn Sie es erlauben, liest sie Ihre meistbesuchten Websites und deren Icons, um sie im neuen Tab anzuzeigen; das bleibt auf Ihrem Gerät.',
            'Pro-Tarife. In der kostenlosen Version lädt die Erweiterung die Liste der Pro-Tarife nur von unserem Server herunter, wenn Sie auf „Tarife ansehen“ oder „Erneut versuchen“ klicken; mit Pro aktualisiert sie die Liste außerdem, wenn Sie die Einstellungen öffnen und die Liste älter als einen Tag ist. Die Anfrage enthält nichts über Sie oder darüber, was Sie in den Tools tun; Ihr Browser fügt nur hinzu, was er jeder Anfrage hinzufügt (Ihre IP-Adresse sowie Name und Version des Browsers).',
            'Pro-Lizenz. Wenn Sie Pro aktivieren, sendet die Erweiterung den eingegebenen Lizenzschlüssel und eine Zufallszahl, die sie für diese Installation erzeugt, an unseren Lizenzserver, um den Kauf zu bestätigen. Danach sendet sie, etwa einmal pro Woche, solange Sie die Erweiterung nutzen, nur noch die Lizenznummer, diese Installationsnummer und ein dafür ausgestelltes zufälliges Geheimnis. Sie sendet nie etwas, was Sie in den Tools eingeben, einfügen oder öffnen, Ihre Einstellungen oder Ihren Verlauf. Wenn Sie Pro in den Einstellungen deaktivieren, wird die Lizenz aus diesem Browser entfernt und die Installation auf dem Server freigegeben.',
          ],
          items: [],
        },
        {
          heading: 'Die Begleit-App',
          paragraphs: [
            'Die Begleit-App läuft auf Ihrem Computer. Sie liest nur die Repositories, die Sie bei ihr anmelden, hält deren lokalen Verlauf auf Ihrem Computer und spricht mit der Erweiterung über Native Messaging von Chrome. Nichts, was sie liest, wird an uns gesendet. Wenn Sie aus ihr pushen, spricht Ihr Computer mit Ihrem eigenen Git-Remote, wie Git es immer tut.',
          ],
          items: [],
        },
        {
          heading: 'Ihr Konto auf dieser Website',
          paragraphs: ['Ein Konto brauchen Sie nur zum Kaufen und Verwalten von Pro. Dafür speichern wir:'],
          items: [
            'Ihre E-Mail-Adresse und die Art Ihrer Anmeldung; bei Google den Namen und die Adresse, die Google weitergibt;',
            'wann das Konto erstellt wurde und wann Sie sich zuletzt angemeldet haben;',
            'Ihre Anmeldesitzungen, mit der IP-Adresse und dem Browser, von denen sie kamen, und ein Protokoll der Anmeldeereignisse, das unser Anmeldedienst führt.',
          ],
        },
        {
          heading: 'Käufe',
          paragraphs: [
            'Stripe wickelt die Zahlungen ab. Ihre Kartendaten, Rechnungsadresse und Ihr Land bleiben bei Stripe, nie bei uns. Wir senden Stripe nur eine Zufallszahl für die Kasse, den gewählten Preis, die Sprache der Kasse und die Adressen, unter denen Sie zu unserer Website zurückgeleitet werden. Ihre E-Mail-Adresse und Ihren Namen geben Sie selbst bei Stripe ein.',
            'Von Stripe speichern wir die Kundennummer, die Ihr Konto mit Ihren Zahlungen verbindet, damit Sie das Abonnement verwalten können, und die Zahlungsereignisse, die Ihre E-Mail-Adresse enthalten, 90 Tage lang.',
          ],
          items: [],
        },
        {
          heading: 'Lizenzen',
          paragraphs: [
            'Zu jeder Lizenz speichern wir ihre Nummer und wem sie gehört, die Zufallszahlen der damit aktivierten Installationen und wann jede aktiviert und zuletzt geprüft wurde. Wir speichern nichts darüber, wie Sie die Tools nutzen. Lizenzschlüssel werden nur als Hashes gespeichert. Unser Lizenzserver speichert keine IP-Adressen; er hält sie einige Minuten im Arbeitsspeicher, um zu begrenzen, wie oft eine Adresse ihn aufrufen kann.',
          ],
          items: [],
        },
        {
          heading: 'E-Mails',
          paragraphs: [
            'Wir senden E-Mails, die Sie brauchen: um sich anzumelden oder ein Passwort festzulegen, mit Ihrem Lizenzschlüssel nach einem Kauf und zu Ihrem Abonnement. Sie laufen über unseren Maildienst.',
          ],
          items: [],
        },
        {
          heading: 'Analyse und Cookies',
          paragraphs: [
            'Diese Website kann Google Analytics 4 verwenden, um Besuche zu zählen. Solange Sie die Analyse nicht zulassen, erhält es nur Pings ohne Cookies und ohne Kennung. Besucher in der EU werden zuerst gefragt; um zu wissen, ob Sie dazugehören, fragt die Website unseren eigenen Server, der nur mit Ja oder Nein antwortet. Die Cookie-Richtlinie listet jedes Cookie und jeden gespeicherten Wert auf, und dort können Sie Ihre Auswahl ändern.',
          ],
          items: [],
        },
        {
          heading: 'Warum wir Ihre Daten verwenden dürfen',
          paragraphs: ['Nach der DSGVO stützen wir uns auf:'],
          items: [
            'die Erfüllung unseres Vertrags mit Ihnen: Ihr Konto, Käufe, Lizenzen und die dafür nötigen E-Mails;',
            'Ihre Einwilligung: die Analyse, die Sie jederzeit widerrufen können;',
            'unsere berechtigten Interessen: die Dienste sicher zu halten und Missbrauch zu begrenzen;',
            'rechtliche Pflichten: Aufzeichnungen über Käufe so lange aufzubewahren, wie das Steuerrecht es verlangt.',
          ],
        },
        {
          heading: 'Wer die Daten sonst verarbeitet',
          paragraphs: ['Wir nutzen diese Dienste, jeden nur für seinen Teil:'],
          items: [
            'Supabase: unsere Datenbank und die Anmeldung;',
            'Google: die Anmeldung mit Google, wenn Sie sie wählen, und Google Analytics, wenn Sie es zulassen;',
            'Stripe (und Link, wo Stripe das Abonnement verkauft): Zahlungen;',
            'unser Hosting-Anbieter, unser Maildienst und verschlüsselte Backups.',
          ],
        },
        {
          heading: 'Wie lange wir sie speichern',
          paragraphs: [
            'Ihr Konto und Ihre Lizenzen, solange Sie das Konto behalten; Zahlungsereignisse, 90 Tage; Aufzeichnungen über Käufe, so lange, wie das Gesetz es verlangt. Was die Erweiterung und die Begleit-App speichern, bleibt auf Ihrem Computer, bis Sie es löschen.',
          ],
          items: [],
        },
        {
          heading: 'Ihre Rechte',
          paragraphs: [
            'Sie können von uns eine Kopie Ihrer Daten verlangen, sie berichtigen oder löschen lassen, ihre Verarbeitung einschränken oder ihr widersprechen und sie in einem übertragbaren Format erhalten; eine Einwilligung können Sie jederzeit widerrufen. Um Ihr Konto zu löschen, schreiben Sie an {email}. Sie können sich auch bei einer Datenschutzbehörde beschweren.',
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
          heading: 'Änderungen dieser Erklärung',
          paragraphs: [
            'Wir können diese Erklärung aktualisieren; das Datum oben sagt, wann sie zuletzt geändert wurde. Diese Erklärung ist auf Englisch verfasst; die Übersetzungen dienen Ihrer Bequemlichkeit, und der englische Text hat Vorrang.',
          ],
          items: [],
        },
      ],
    },
    impressum: {
      title: 'Impressum',
      description:
        'Wer DevTab.Dev und diese Website bereitstellt und wie Sie uns erreichen: Name, Anschrift und Vertreter des Anbieters sowie die Kontaktadresse (Impressum).',
      heading: 'Impressum',
      provider: 'Anbieter',
      representedBy: 'Vertreten durch',
      contact: 'Kontakt',
      email: 'E-Mail',
      website: 'Website',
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
          'Lassen uns Besuche zählen und sehen, welche Seiten gelesen werden, damit wir die Website verbessern können. Wir verwenden Google Analytics 4. Solange Sie sie nicht zulassen, erhält es nur Pings ohne Cookies und ohne Kennung.',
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
        ga: {
          name: '_ga, _ga_*',
          purpose: 'Google Analytics 4: unterscheidet Besuche, nur wenn Sie Analyse zulassen',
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
  // English placeholders until the owner's texts (en.ts, `landing`).
  landing: en.landing,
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
    /** /tools/: the tool pages by category. */
    index: {
      crumb: 'Tools',
      title: 'Entwickler-Tools nach Kategorie',
      description:
        'Die Tools von DevTab.Dev, einer Chrome-Erweiterung für Entwickler, nach Kategorie: Formatierung, Kodierung, Konverter, Krypto, Text, Web, Zeit und Generatoren.',
      heading: 'Tools',
      lead: 'Jedes Tool mit eigener Seite, nach Kategorie: was es tut, seine Einstellungen und seine Grenzen, aus seinem Code gelesen.',
    },
  },
  notFound: {
    title: 'Seite nicht gefunden',
    description: 'Unter dieser Adresse gibt es keine Seite.',
    heading: 'Seite nicht gefunden',
    message: 'Unter dieser Adresse gibt es keine Seite.',
    home: 'Zur Startseite',
  },
} satisfies Messages;
