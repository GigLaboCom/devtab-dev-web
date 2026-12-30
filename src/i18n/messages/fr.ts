/**
 * French. Keys are English's (`messages/en.ts`), the strings are French.
 * A working translation of the working English texts (docs/localisation.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import type { Messages } from './en.ts';

export default {
  language: { name: 'Français' },
  site: {
    name: wordmark,
    skipToContent: 'Aller au contenu',
    account: 'Compte',
    github: 'Code source sur GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'Sur cette page',
    themeSystem: 'Thème : celui du système. Passer au clair',
    themeLight: 'Thème : clair. Passer au sombre',
    themeDark: 'Thème : sombre. Passer à celui du système',
    languageSwitch: 'Langue',
    codeFont: {
      label: 'Police et taille du code',
      font: 'Police du code',
      size: 'Taille du code',
      sizeValue: '{size} px',
      smaller: 'Code plus petit',
      larger: 'Code plus grand',
      reset: 'Rétablir par défaut',
    },
    zoom: { open: 'Ouvrir en taille réelle', openClip: 'Ouvrir en plus grand', close: 'Fermer', loading: 'Chargement' },
    /** The store button that names the visitor's browser, the bands and the reminder (src/components/GetExtension.astro). */
    get: {
      addTo: 'Ajouter à {browser}',
      forChrome: 'Obtenir pour Chrome',
      notIn:
        'Pas encore dans {browser}. Fonctionne dans Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera et Vivaldi sur ordinateur.',
      phone: 'M’envoyer le lien',
      phoneNote:
        'DevTab.Dev est pour l’ordinateur : Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera ou Vivaldi.',
      copied: 'Lien copié',
      edgeNote: 'Depuis le Chrome Web Store : Edge demande une fois d’autoriser les extensions d’autres boutiques.',
      browserToo: 'DevTab.Dev fonctionne aussi dans {browser}',
      firefoxLink: 'Vous utilisez Firefox ? Comment DevTab.Dev y fonctionne',
      close: 'Fermer',
      features: {
        title: '40+ outils, ouverts dans chaque nouvel onglet.',
        body: 'Gratuits et complets, sans compte, et ils fonctionnent hors ligne.',
      },
      review: {
        title: 'Voyez ce que votre agent a modifié, avant de valider.',
        body: 'Gratuit, sans compte. L’app compagnon pour macOS et Linux ouvre vos projets.',
      },
      toolCard: {
        title: 'Cet outil dans chaque nouvel onglet',
        body: 'Hors ligne, avec 40+ autres outils. Gratuit.',
      },
      clip: {
        open: 'Qu’est-ce que DevTab.Dev ? Une courte vidéo',
        caption: 'Votre shell, la relecture des changements de votre agent et 40+ outils, dans chaque nouvel onglet.',
        label: 'DevTab.Dev en action, sans son : le terminal, la relecture des changements, les outils',
      },
      toolBand: {
        title: 'Cet outil, dans chaque nouvel onglet.',
        body: 'Le même outil et 40+ autres, hors ligne, dans DevTab.Dev. Gratuit, sans compte.',
      },
      toast: {
        title: 'Vous aimez ce que vous voyez ?',
        body: 'Tous les outils dans chaque nouvel onglet, hors ligne. Gratuit, sans compte.',
      },
      toolToast: {
        title: 'Vous utilisez cet outil tous les jours ?',
        body: 'Gardez-le dans chaque nouvel onglet, hors ligne, avec 40+ autres. Gratuit, sans compte.',
      },
    },
  },
  pages: {
    home: {
      title: 'Projets, Git et un terminal dans le navigateur',
      description:
        'Terminal, projets Git et 40+ outils hors ligne dans un onglet. Le terminal et les projets passent par l’app compagnon gratuite.',
    },
    pro: {
      title: 'Formules Pro',
      description: 'Les formules Pro et leurs prix.',
      heading: 'Formules Pro',
      listLabel: 'Formules Pro',
      perMonth: 'par mois',
      perYear: 'par an',
      once: 'paiement unique',
      plusVat: '+ TVA',
      perMemberMonth: 'par membre et par mois',
      perMemberYear: 'par membre et par an',
      fromMembers: '{price} chacun à partir de {count} membres',
      teamsHeading: 'Pour les équipes',
      teamsIntro:
        'Un seul abonnement pour toute l’équipe. Invitez les membres par e-mail ; chacun connecte ses propres navigateurs.',
      free: 'Gratuit',
      freeNote: 'Gratuit pour toujours',
      choose: 'Choisir « {name} »',
      soon: 'Bientôt',
      current: 'Votre formule',
      switch: 'Passer à la formule « {name} »',
      included: 'Inclus dans votre formule',
      notOpen: 'Les achats ne sont pas encore ouverts.',
      trial: 'Essayez Pro gratuitement pendant {days} jours. Aucune carte requise.',
      trialStart: 'Commencer l’essai gratuit',
      owned: 'Vous avez Pro.',
      manage: 'Gérer votre licence',
      empty: 'Aucune formule n’est encore proposée.',
      unavailable: 'Impossible de charger les formules. Réessayez plus tard.',
    },
    signIn: {
      title: 'Connexion',
      description: 'Connectez-vous avec votre adresse e-mail.',
      heading: 'Connexion',
      intro: 'Nous vous enverrons un e-mail avec un lien de connexion et un code.',
      emailLabel: 'Adresse e-mail',
      send: 'Envoyer l’e-mail',
      sent: 'Nous avons envoyé un lien de connexion et un code à {email}.',
      sentNote: 'Ouvrez le lien dans ce navigateur, ou saisissez le code ici.',
      codeLabel: 'Code',
      verify: 'Se connecter',
      otherAddress: 'Utiliser une autre adresse',
      signedIn: 'Vous êtes connecté en tant que {email}.',
      signOut: 'Se déconnecter',
      unavailable: 'La connexion n’est pas disponible pour le moment.',
      or: 'ou',
      google: 'Continuer avec Google',
      passwordLabel: 'Mot de passe',
      signInPassword: 'Se connecter',
      forgot: 'Mot de passe oublié ?',
      noAccount: 'Pas encore de compte ?',
      signUp: 'Créer un compte',
      passwordChanged: 'Votre nouveau mot de passe est enregistré.',
      errorEmail: 'Saisissez une adresse e-mail valide.',
      errorSend: 'Impossible d’envoyer l’e-mail. Réessayez plus tard.',
      errorCode: 'Ce code est incorrect ou a expiré.',
      errorLink: 'Ce lien n’a pas fonctionné. Saisissez plutôt le code de l’e-mail.',
      errorRate: 'Trop de tentatives. Réessayez plus tard.',
      errorCredentials: 'L’adresse e-mail ou le mot de passe est incorrect.',
      errorUnconfirmed:
        'Confirmez d’abord votre adresse : ouvrez le lien ou saisissez le code de l’e-mail que nous avons envoyé.',
      errorFailed: 'Impossible de vous connecter. Réessayez plus tard.',
      errorGoogle: 'Impossible de vous connecter avec Google. Réessayez, ou utilisez un autre moyen.',
      errorPasswordWeak: 'Ce mot de passe est trop faible. Choisissez-en un plus long.',
      errorPasswordLong: 'Ce mot de passe est trop long : 72 caractères au maximum.',
      errorPasswordMismatch: 'Les deux mots de passe ne correspondent pas.',
      errorInvite: 'Ce lien a expiré ou a déjà été utilisé. Connectez-vous plutôt avec l’adresse utilisée pour payer.',
    },
    /** /sign-up/: a new account with a password; awaiting the owner. */
    signUp: {
      title: 'Créer un compte',
      description: 'Créez un compte avec votre adresse e-mail et un mot de passe.',
      heading: 'Créer un compte',
      intro: 'Nous vous enverrons un e-mail pour confirmer l’adresse.',
      confirmLabel: 'Répétez le mot de passe',
      submit: 'Créer le compte',
      haveAccount: 'Vous avez déjà un compte ?',
      signIn: 'Se connecter',
      errorExists: 'Un compte existe déjà avec cette adresse. Connectez-vous plutôt.',
    },
    /** /forgot-password/: a mail to set a new password; awaiting the owner. */
    forgotPassword: {
      title: 'Mot de passe oublié',
      description: 'Recevez un e-mail pour définir un nouveau mot de passe.',
      heading: 'Mot de passe oublié',
      intro: 'Nous vous enverrons un e-mail avec un lien et un code pour définir un nouveau mot de passe.',
      sent: 'S’il existe un compte pour {email}, nous lui avons envoyé un lien et un code.',
      verify: 'Continuer',
      back: 'Retour à la connexion',
      errorLink: 'Ce lien n’a pas fonctionné. Saisissez le code de l’e-mail, ou demandez-en un nouveau.',
    },
    /** /reset-password/: the new password, after the mail's link or code; awaiting the owner. */
    resetPassword: {
      title: 'Définir un nouveau mot de passe',
      description: 'Choisissez un nouveau mot de passe pour votre compte.',
      heading: 'Définir un nouveau mot de passe',
      intro: 'Choisissez un nouveau mot de passe pour {email}.',
      passwordLabel: 'Nouveau mot de passe',
      confirmLabel: 'Répétez le nouveau mot de passe',
      submit: 'Enregistrer le mot de passe',
      expired:
        'Cette page ne fonctionne que juste après avoir ouvert le lien, ou saisi le code, d’un e-mail de réinitialisation du mot de passe.',
      again: 'Demander un nouvel e-mail',
      errorSame: 'Le nouveau mot de passe doit être différent de l’ancien.',
      errorUpdate: 'Impossible d’enregistrer le mot de passe. Réessayez plus tard.',
    },
    /** /pro/connect/: connecting the extension to the account; awaiting the owner. */
    connect: {
      title: 'Connecter l’extension',
      description: 'Connectez l’extension de ce navigateur à votre compte.',
      heading: 'Connecter l’extension',
      working: 'Connexion de l’extension dans ce navigateur…',
      connected: 'C’est fait : l’extension de ce navigateur a maintenant votre licence.',
      noExtension: 'L’extension n’est pas installée dans ce navigateur, ou sa version ne peut pas se connecter.',
      noLicence: 'Votre compte n’a pas encore de licence active.',
      seats: 'Votre licence est active dans autant de navigateurs qu’elle le permet. Déconnectez-en d’abord un.',
      inactive: 'Votre licence n’est pas active : l’abonnement a pris fin ou la clé a été bloquée.',
      failed: 'Impossible de connecter l’extension. Réessayez, ou saisissez votre clé de licence dans l’extension.',
      keyNote:
        'Vous pouvez toujours saisir plutôt votre clé de licence dans l’extension.<!-- firefox --> Dans Firefox, c’est la seule façon : ce site ne peut pas y joindre l’extension.<!-- /firefox -->',
      plans: 'Voir les formules',
    },
    /** /pro/checkout/: buying a plan, with or without an account; awaiting the owner. */
    checkout: {
      title: 'Paiement',
      description: 'Achetez une formule, avec ou sans compte.',
      heading: 'Paiement',
      membersLabel: 'Membres',
      membersNote: 'Au moins {count}. Vous pouvez modifier le nombre sur la page de paiement, et plus tard.',
      signedInAs: 'Vous achetez en tant que {email} : la licence va à ce compte.',
      notYou: 'Ce n’est pas vous ?',
      pay: 'Passer au paiement',
      guestNote:
        'Aucun compte nécessaire : la page de paiement demande votre adresse e-mail, et la licence va au compte de cette adresse. S’il n’existe pas encore, nous vous enverrons par e-mail un lien pour l’ouvrir.',
      payGuest: 'Acheter sans compte',
      signInFirst: 'Connectez-vous pour acheter : la licence va à votre compte.',
      signInToBuy: 'Se connecter pour acheter',
      continueHeading: 'Vers le paiement',
      continueNote: 'Redirection vers la page de paiement…',
      continue: 'Passer au paiement',
      notForSale: 'Cette formule ne peut pas être achetée pour le moment.',
      plans: 'Voir les formules',
      errorUnavailable: 'Cette formule ne peut pas être achetée pour le moment.',
      errorOwned: 'Vous avez déjà une formule payante. Changez-en au lieu d’en acheter une autre.',
      errorMembers: 'Choisissez entre {min} et 1000 membres.',
      errorSignedOut: 'Vous n’êtes plus connecté. Reconnectez-vous pour acheter.',
      errorGuestOff: 'L’achat sans compte n’est pas disponible pour le moment. Connectez-vous pour acheter.',
      errorPayments: 'Impossible de lancer le paiement. Réessayez plus tard.',
      modalLabel: 'Paiement',
      modalClose: 'Fermer',
      modalLoading: 'Chargement du formulaire de paiement…',
    },
    /** /pro/trial/: the trial without a card; awaiting the owner. */
    trial: {
      title: 'Essai gratuit',
      description: 'Essayez Pro gratuitement, sans carte.',
      heading: 'Essai gratuit',
      intro: 'Essayez Pro gratuitement pendant {days} jours. Aucune carte requise, et rien n’est facturé à la fin.',
      signedInAs: 'Vous le commencez en tant que {email}. Un essai par adresse e-mail.',
      start: 'Commencer l’essai gratuit',
      signInNote: 'Connectez-vous pour le commencer : l’essai appartient à votre compte, un par adresse e-mail.',
      signIn: 'Se connecter pour commencer',
      off: 'Aucun essai gratuit n’est proposé pour le moment.',
      plans: 'Voir les formules',
      startedHeading: 'Votre essai a commencé',
      startedNote: 'Il dure jusqu’au {date}.',
      keyLabel: 'Votre clé de licence',
      keyNote:
        'Copiez-la maintenant : elle n’est affichée qu’une fois. La connexion depuis votre compte ne demande aucune clé.',
      connect: 'Connecter l’extension',
      errorUsed: 'Cette adresse e-mail a déjà eu un essai gratuit.',
      errorNotEligible: 'L’essai gratuit est réservé à ceux qui n’ont pas encore acheté de licence.',
      errorSignedOut: 'Vous n’êtes plus connecté. Reconnectez-vous pour commencer l’essai.',
      errorUnavailable: 'Impossible de commencer l’essai. Réessayez plus tard.',
    },
    /** /pro/thanks/: the return from the payment page, and the invite's landing; awaiting the owner. */
    thanks: {
      title: 'Votre achat',
      description: 'Où en est votre achat.',
      heading: 'Votre achat',
      nothing:
        'Il n’y a rien à afficher ici. Ouvrez cette page dans le navigateur où vous avez payé, ou connectez-vous avec l’adresse utilisée pour payer.',
      open: 'Votre paiement est en cours de confirmation. Cela prend quelques secondes.',
      openGuest:
        'Une fois le paiement passé, la licence va au compte de l’adresse utilisée pour payer. S’il n’existe pas encore, nous vous enverrons par e-mail un lien pour l’ouvrir.',
      reload: 'Recharger la page',
      waiting: 'En attente de la confirmation du paiement…',
      waitingSlow:
        'La confirmation prend plus de temps que d’habitude. Rechargez la page dans une minute ; votre clé de licence et les étapes pour connecter l’extension seront ici.',
      handing: 'Activation de Pro dans DevTab.Dev dans ce navigateur…',
      active: 'Pro est maintenant actif dans DevTab.Dev.',
      hasLicence:
        'DevTab.Dev dans ce navigateur a déjà une licence. Pour utiliser celle-ci, saisissez la clé dans l’extension.',
      expired: 'Ce paiement a expiré avant d’être réglé.',
      done: 'Merci ! Votre licence est active.',
      keyLabel: 'Votre clé de licence',
      keyNote:
        'Copiez-la maintenant : elle n’est affichée qu’une fois. Vous pouvez la saisir dans l’extension au lieu de connecter celle-ci.',
      keyHint: 'Votre clé de licence se termine par {hint}.',
      connect: 'Connecter l’extension',
      connectNote:
        'Connectez l’extension de ce navigateur à votre compte ; elle n’aura alors besoin d’aucune clé.<!-- firefox --> Dans Firefox, saisissez plutôt la clé dans l’extension.<!-- /firefox -->',
      setPassword: 'Définir un mot de passe',
      passwordNote:
        'Facultatif : pour vous connecter avec un mot de passe la prochaine fois. Vous pouvez toujours vous connecter par e-mail.',
      invited:
        'Consultez vos e-mails : nous avons envoyé à l’adresse utilisée pour payer un lien pour ouvrir votre compte. La licence s’y trouve, tout comme la connexion de l’extension.',
      existing:
        'La licence est dans votre compte. Connectez-vous avec l’adresse utilisée pour payer pour connecter l’extension.',
      signIn: 'Se connecter',
      plans: 'Voir les formules',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Vos licences',
      description: 'Vos licences Pro et votre abonnement.',
      heading: 'Vos licences',
      signedInAs: 'Connecté en tant que {email}.',
      none: 'Ce compte n’a aucune licence.',
      noneNote: 'Achat fait avec une autre adresse e-mail ? Déconnectez-vous et connectez-vous avec celle-là.',
      plans: 'Voir les formules',
      listLabel: 'Licences',
      kindSubscription: 'Abonnement',
      kindLifetime: 'À vie',
      kindTrial: 'Essai gratuit',
      kindComplimentary: 'Offerte',
      statusActive: 'Active',
      statusEnded: 'Terminée',
      statusRevoked: 'Révoquée',
      renews: 'Se renouvelle le {date}.',
      nextPlan: '{name} commence le {date}.',
      endsOn: 'Se termine le {date}.',
      endedOn: 'Terminée le {date}.',
      trialEnds: 'L’essai se termine le {date}.',
      noEnd: 'Pas de date de fin.',
      lifetimeNote: 'Payée une seule fois : elle ne se renouvelle pas, et il n’y a aucun abonnement à gérer.',
      trialNote: 'Un essai se termine tout seul : rien à résilier, et rien n’est facturé.',
      complimentaryNote: 'Offerte sans paiement : il n’y a aucun abonnement à gérer.',
      key: 'Clé de licence se terminant par {hint}',
      portal: 'Gérer l’abonnement',
      portalNote:
        'Changez de formule, résiliez ou reprenez, mettez à jour la carte et obtenez les factures sur la page du prestataire de paiement.',
      checkNow:
        'Les changements arrivent dans l’extension à sa prochaine vérification. Pour les voir tout de suite, appuyez sur « Vérifier maintenant » dans l’extension.',
      continueHeading: 'Vers votre abonnement',
      continueNote: 'Ouverture de la page du prestataire de paiement…',
      continue: 'Continuer',
      errorNotFound: 'Cette licence n’est pas dans votre compte.',
      errorNoProvider: 'Cette licence n’a aucun abonnement à gérer.',
      errorSignedOut: 'Vous n’êtes plus connecté. Connectez-vous de nouveau pour gérer votre abonnement.',
      errorUnavailable: 'Impossible d’ouvrir la page du prestataire de paiement. Réessayez plus tard.',
      errorLoad: 'Impossible de charger vos licences. Réessayez plus tard.',
      switchHeading: 'Passer à la formule « {name} »',
      switchNow:
        'Vous payez aujourd’hui le prix de la formule « {name} », moins la partie inutilisée de votre formule actuelle. La page suivante affiche le montant avant que vous ne confirmiez.',
      switchLater:
        'La formule « {name} » commence le {date}, quand la période que vous avez payée sera terminée. Rien n’est facturé aujourd’hui et rien n’est remboursé.',
      switchLaterNoDate:
        'La formule « {name} » commence quand la période que vous avez payée sera terminée. Rien n’est facturé aujourd’hui et rien n’est remboursé.',
      switchLifetime:
        'Vous payez le prix de la formule « {name} » une seule fois, moins la partie inutilisée de votre formule actuelle. Votre abonnement s’annule ensuite de lui-même, sans autre prélèvement.',
      switchSame: 'La formule « {name} » est celle que vous avez déjà.',
      switchNothing: 'Vous avez la formule « {name} » : il n’y a rien à changer.',
      errorNotSubscription: 'Cette licence n’a aucun abonnement actif à changer.',
    },
    /**
     * After the extension is removed, /uninstalled/: the page Chrome opens
     * then (the extension's `runtime.setUninstallURL`, nothing in the
     * address). A short thanks, where to report a problem, the way back to
     * the store. No form; not indexed. Working text.
     */
    uninstalled: {
      title: 'L’extension DevTab.Dev a été supprimée',
      description:
        'L’extension DevTab.Dev a été supprimée de votre navigateur. Signalez ce qui n’a pas fonctionné ou ajoutez-la de nouveau depuis la boutique.',
      heading: 'L’extension DevTab.Dev a été supprimée',
      thanks: 'Merci de l’avoir essayée.',
      problem: 'Quelque chose n’a pas fonctionné ? {link}.',
      problemLink: 'Signaler un problème sur GitHub',
      back: 'Vous avez changé d’avis ? <!-- until-firefox -->{link}<!-- /until-firefox --><!-- firefox -->Ajoutez de nouveau DevTab.Dev depuis le {link}, depuis {edge} ou depuis {firefox}<!-- /firefox -->.',
      backLink:
        '<!-- until-firefox -->Ajouter de nouveau DevTab.Dev depuis le Chrome Web Store<!-- /until-firefox --><!-- firefox -->Chrome Web Store<!-- /firefox -->',
      backEdge: 'Microsoft Edge Add-ons',
      backFirefox: 'Firefox Add-ons',
      companion: 'Vous aviez aussi installé l’app compagnon ? Elle reste sur votre ordinateur : {link}.',
      companionLink: 'comment la supprimer',
      /**
       * The form after removal (src/components/UninstallFeedback.astro), shown when the deployment has a Turnstile
       * site key: each question and answer by its id in config/uninstall-feedback.json, whose English words the
       * English ones equal (tests/uninstall-feedback.test.ts). Draft texts, awaiting the owner.
       */
      form: {
        heading: 'Dites-nous pourquoi vous l’avez supprimée',
        intro:
          'Toutes les questions sont facultatives : répondez à au moins une, ou écrivez un commentaire. Cela nous aide à corriger ce qui n’a pas fonctionné.',
        several: 'Plusieurs choix possibles.',
        notChosen: 'Non choisi',
        questions: {
          reasons: {
            question: 'Pourquoi avez-vous supprimé DevTab.Dev ?',
            answers: {
              not_working: 'Elle ne fonctionnait pas',
              companion: 'Configurer l’app compagnon était trop compliqué',
              terminal: 'Le terminal ne fonctionnait pas chez moi',
              projects: 'Les projets ne fonctionnaient pas chez moi',
              missing_feature: 'Il manque une fonctionnalité dont j’ai besoin',
              other_tool: 'J’utilise un autre outil',
              not_needed: 'Je n’en ai plus besoin',
              other: 'Autre chose',
            },
          },
          stage: {
            question: 'À quel moment a-t-elle cessé de fonctionner pour vous ?',
            answers: {
              install: 'L’installation de l’extension',
              start_page: 'La page du nouvel onglet',
              tools: 'Les outils',
              companion: 'L’installation ou la connexion de l’app compagnon',
              projects: 'L’ouverture de mes projets',
              terminal: 'Le terminal',
              pro: 'L’achat ou l’activation de Pro',
              none: 'Elle n’a pas cessé de fonctionner',
            },
          },
          usage: {
            question: 'Combien de temps l’avez-vous utilisée ?',
            answers: {
              under_day: 'Moins d’un jour',
              days: 'Quelques jours',
              weeks: 'Quelques semaines',
              months: 'Des mois',
            },
          },
          comeback: {
            question: 'Qu’est-ce qui vous ferait revenir ?',
            answers: {
              easier_setup: 'Une configuration plus simple',
              fixes: 'Une correction de ce qui n’a pas fonctionné',
              missing_feature: 'La fonctionnalité qui me manque',
              lower_price: 'Un prix plus bas pour Pro',
              better_docs: 'Une documentation plus claire',
              nothing: 'Rien, j’en ai fini avec elle',
            },
          },
        },
        comment: 'Autre chose à nous dire ?',
        commentNote: 'Jusqu’à {max} caractères.',
        email: 'Adresse e-mail (seulement si vous voulez une réponse)',
        emailNote: 'Uniquement pour vous répondre : elle n’est ajoutée à aucune liste de diffusion.',
        privacy:
          'Vos réponses, la langue de la page, la version de l’extension<!-- until-firefox -->, <!-- /until-firefox --><!-- firefox --> et <!-- /firefox -->votre système d’exploitation<!-- firefox --> (pas depuis Firefox)<!-- /firefox -->, votre navigateur et votre adresse IP sont envoyés par e-mail aux personnes qui font DevTab.Dev, et Cloudflare Turnstile vérifie que vous n’êtes pas un robot. {link}.',
        privacyLink: 'Politique de confidentialité',
        noScript:
          'L’envoi de ce formulaire nécessite JavaScript, désactivé dans ce navigateur : il vérifie que vous n’êtes pas un robot. Vous pouvez toujours signaler un problème sur GitHub.',
        send: 'Envoyer',
        sending: 'Envoi…',
        sent: 'Merci : vos réponses ont été envoyées.',
        errorNoAnswer: 'Répondez à au moins une question ou écrivez un commentaire.',
        errorWait: 'Attendez la fin de la vérification anti-robot, puis envoyez de nouveau.',
        errorWidget:
          'La vérification anti-robot ne s’est pas chargée : le formulaire ne peut pas être envoyé. Vous pouvez toujours signaler un problème sur GitHub.',
        errorInvalid: 'Quelque chose ne va pas dans le formulaire : vérifiez l’adresse e-mail.',
        errorVerification: 'La vérification anti-robot a échoué. Réessayez.',
        errorRate: 'Trop de tentatives. Attendez une minute et réessayez.',
        errorUnavailable: 'L’envoi n’est pas disponible pour le moment. Réessayez plus tard.',
        errorMail: 'Vos réponses n’ont pas pu être envoyées pour le moment. Réessayez dans quelques minutes.',
        errorNetwork: 'Le serveur est injoignable. Vérifiez votre connexion et réessayez.',
      },
    },
    terms: {
      title: 'Conditions d’utilisation',
      description:
        'Conditions d’utilisation de DevTab.Dev, de son application compagnon et du site : formules, essai, licences, résiliation, remboursements, responsabilité.',
      heading: 'Conditions d’utilisation',
      updated: 'Dernière mise à jour : 30 décembre 2026',
      intro:
        'Bienvenue sur DevTab.Dev, fourni par {operator}. En installant ou en utilisant l’extension <!-- until-firefox -->Chrome <!-- /until-firefox -->DevTab.Dev<!-- firefox --> pour Chrome, Edge ou Firefox<!-- /firefox -->, son application compagnon ou ce site, vous acceptez les présentes conditions. Si vous ne les acceptez pas, veuillez ne pas les utiliser.',
      sections: [
        {
          heading: 'Ce qu’est DevTab.Dev',
          paragraphs: [
            'DevTab.Dev est <!-- until-firefox -->une extension Chrome<!-- /until-firefox --><!-- firefox -->une extension pour Chrome, Edge et Firefox<!-- /firefox --> qui propose :',
          ],
          items: [
            'des outils pour développeurs dans la page Nouvel onglet, qui fonctionnent hors ligne, dans votre navigateur ;',

            'une application compagnon facultative sur votre ordinateur, qui donne à l’extension vos dépôts locaux (fichiers, modifications, commits) et un terminal ;',

            'Pro, une formule payante qui ajoute de la mémoire aux outils (leur historique, les options enregistrées) et plus encore ; la page des formules détaille tout.',
          ],
        },
        {
          heading: 'Formules et prix',
          paragraphs: [
            'Chaque outil est gratuit et fonctionne en entier, sans compte. Pro est un abonnement payé chaque mois ou chaque année, ou À vie : payé une seule fois, sans renouvellement et sans date de fin. Là où des formules pour équipes sont proposées, elles se paient par membre.',

            'Les prix de la page des formules s’entendent hors TVA. La page de paiement ajoute la TVA qui vous est applicable et affiche le total avant que vous ne payiez.',
            'Vous pouvez changer de formule dans votre compte. Le passage de mensuel à annuel, ou à À vie, prend effet immédiatement : vous payez le nouveau prix moins la part inutilisée de la période déjà payée, et À vie met fin à l’abonnement. Le passage d’annuel à mensuel prend effet à la fin de l’année payée, sans remboursement.',
          ],
          items: [],
        },
        {
          heading: 'Essai gratuit',
          paragraphs: [
            'Nous pouvons proposer un essai gratuit de Pro, sans carte, pour le nombre de jours indiqué sur la page des formules. L’essai est limité à un par adresse e-mail et nécessite un compte ; il n’est pas proposé après un achat. Il se termine de lui-même, et rien n’est facturé.',
          ],
          items: [],
        },
        {
          heading: 'Votre compte',
          paragraphs: [
            'L’extension n’a pas besoin de compte. L’essai gratuit et la gestion de Pro en demandent un sur ce site. Là où c’est proposé, vous pouvez acheter sans vous connecter : la licence va au compte de l’adresse e-mail avec laquelle vous payez, et s’il n’existe pas, nous en ouvrons un et vous envoyons un lien par e-mail.',
            'Gardez vos identifiants de connexion pour vous : vous êtes responsable de ce qui est fait avec votre compte. Nous pouvons suspendre ou fermer un compte qui enfreint les présentes conditions.',
          ],
          items: [],
        },
        {
          heading: 'Clés de licence',
          paragraphs: [
            'Un achat vous donne une clé de licence qui active Pro dans l’extension. Une licence fonctionne dans un nombre limité de navigateurs à la fois ; désactiver Pro dans l’un d’eux, depuis l’extension, libère sa place.',
            'Ne publiez pas et ne revendez pas votre clé. Nous pouvons révoquer une clé partagée publiquement, et une licence prend fin lorsque son paiement est remboursé ou contesté.',
          ],
          items: [],
        },
        {
          heading: 'Utilisation acceptable',
          paragraphs: ['Vous vous engagez à ne pas :'],
          items: [
            'contourner la vérification de licence qui active Pro, ni aider d’autres personnes à le faire ;',
            'utiliser DevTab.Dev à des fins illégales, nuisibles ou trompeuses ;',
            'perturber nos serveurs ou leur utilisation par d’autres personnes, ni les surcharger.',
          ],
        },
        {
          heading: 'Paiements',
          paragraphs: [
            'Pro est vendu par Link, un service de Stripe, comme l’indique la page de paiement avant que vous ne payiez. Les conditions de Link s’appliquent à la vente, aux reçus et à l’assistance pour les paiements, et votre relevé bancaire peut mentionner Link. Nous ne voyons ni ne conservons jamais les données de votre carte.',
          ],
          items: [],
        },
        {
          heading: 'Renouvellement et résiliation',
          paragraphs: [
            'Un abonnement se renouvelle à la fin de chaque période jusqu’à ce que vous le résiliez. Vous pouvez le résilier à tout moment depuis votre compte ; Pro reste actif jusqu’à la fin de la période que vous avez payée. À vie ne se renouvelle pas : il n’y a rien à résilier.',
            'Lorsque Pro prend fin, rien de ce que vous avez enregistré dans l’extension n’est supprimé.',
          ],
          items: [],
        },
        {
          heading: 'Remboursements',
          paragraphs: [
            'Si vous êtes un consommateur dans l’UE, la loi peut vous donner 14 jours pour vous rétracter d’un achat ; les présentes conditions ne vous retirent pas ce droit, et on ne vous demande pas d’y renoncer au moment du paiement. En dehors de cela, une période commencée n’est pas remboursée.',

            'Si Pro ne fonctionne pas comme décrit, écrivez-nous à {email} et nous le réglerons ou vous rembourserons. Vous pouvez aussi interroger Link, qui l’a vendu, au sujet d’un paiement ; dans certains cas, Link rembourse lui-même.',
          ],
          items: [],
        },
        {
          heading: 'Le code source et le nom',
          paragraphs: [
            'Le code source de l’extension est publié sous la Fair Core License (FCL-1.0-ALv2). Les présentes conditions ne restreignent pas les droits que cette licence accorde sur le code. Le nom DevTab.Dev et ses icônes ne sont pas concédés sous licence : une version que vous compilez vous-même doit porter un nom qui vous est propre.',
          ],
          items: [],
        },
        {
          heading: 'Votre contenu',
          paragraphs: [
            'Ce que vous saisissez, collez ou ouvrez dans les outils, ainsi que vos dépôts, vous appartiennent et restent sur votre ordinateur. Nous ne les recevons pas ; la politique de confidentialité indique ce que nous recevons.',
          ],
          items: [],
        },
        {
          heading: 'Absence de garantie et notre responsabilité',
          paragraphs: [
            'Les outils et la relecture s’exécutent sur votre ordinateur ; vérifiez leurs résultats avant de vous y fier. DevTab.Dev est fourni en l’état, sans garanties autres que celles que la loi impose.',
            'Dans la mesure permise par la loi, nous ne sommes pas responsables de la perte de données, de bénéfices ou d’activité, ni des dommages indirects, et notre responsabilité totale est limitée à ce que vous nous avez payé au cours des 12 derniers mois. Cela ne limite pas la responsabilité en cas de faute intentionnelle, de faute lourde, d’atteinte à la vie, à l’intégrité physique ou à la santé, ni lorsque la loi n’autorise aucune limite.',
          ],
          items: [],
        },
        {
          heading: 'Fin de l’utilisation',
          paragraphs: [
            'Vous pouvez cesser d’utiliser DevTab.Dev à tout moment. Nous pouvons suspendre ou mettre fin à votre accès si vous enfreignez les présentes conditions.',
          ],
          items: [],
        },
        {
          heading: 'Modifications de ces conditions',
          paragraphs: [
            'Nous pouvons modifier les présentes conditions ; la date en haut indique quand elles ont changé pour la dernière fois. Nous vous informerons par e-mail, avant son entrée en vigueur, de toute modification qui touche un abonnement payant.',
          ],
          items: [],
        },
        {
          heading: 'Droit applicable',
          paragraphs: [
            'Les présentes conditions sont régies par le droit allemand, à l’exclusion de ses règles de conflit de lois. Si vous êtes un consommateur dans l’UE, vous conservez aussi la protection des dispositions impératives du droit de votre pays.',
            'Les présentes conditions sont rédigées en anglais ; les traductions sont fournies pour votre commodité, et le texte anglais prévaut.',
          ],
          items: [],
        },
        {
          heading: 'Contact',
          paragraphs: ['Pour toute question sur ces conditions : {email}, ou {site}.'],
          items: [],
        },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      description:
        'Ce que l’extension DevTab.Dev, son application compagnon et ce site collectent, pourquoi, où et combien de temps c’est conservé, et comment exercer vos droits.',
      heading: 'Politique de confidentialité',
      updated: 'Dernière mise à jour : 30 décembre 2026',
      intro:
        'DevTab.Dev est conçu pour garder votre travail sur votre ordinateur. Cette politique explique ce que l’extension, son application compagnon et ce site font des données, et le peu que nous recevons.',
      sections: [
        {
          heading: 'Qui est responsable',
          paragraphs: [
            'Le responsable du traitement de vos données personnelles est {operator}. Écrivez à {email} pour toute question sur cette politique.',
          ],
          items: [],
        },
        {
          heading: 'L’extension',
          paragraphs: [
            'Les outils s’exécutent dans votre navigateur et n’envoient jamais ce que vous y saisissez, collez ou ouvrez. Vos paramètres, ainsi que l’historique des outils tant que vous le gardez activé, sont stockés dans le stockage de l’extension sur votre appareil ; les secrets de l’historique ne sont stockés que chiffrés avec votre mot de passe principal. Vous pouvez les supprimer à tout moment dans l’extension.',
            'L’extension ne demande aucun accès aux sites que vous visitez, n’injecte rien dans les pages web et ne contient aucun code d’analyse, de publicité ou de suivi. Tout son code est livré avec elle ; elle ne charge aucun code depuis internet.',

            'Formules Pro. Dans la version gratuite, l’extension ne télécharge la liste des formules Pro depuis notre serveur que lorsque vous appuyez sur Voir les formules ou Réessayer ; avec Pro, elle actualise aussi la liste à l’ouverture des Réglages si elle date de plus d’un jour. La requête indique au plus la langue dans laquelle l’extension est affichée, et rien d’autre sur vous ni sur ce que vous faites dans les outils ; votre navigateur n’ajoute que ce qu’il ajoute à toute requête (votre adresse IP, ainsi que le nom et la version du navigateur).',

            'Licence Pro. Lorsque vous activez Pro, l’extension envoie à notre serveur de licences la clé de licence que vous avez saisie et un nombre aléatoire qu’elle crée pour cette installation, afin de confirmer l’achat.<!-- firefox --> Firefox vous demande votre accord avant que l’extension puisse les envoyer.<!-- /firefox --> Ensuite, environ une fois par semaine tant que vous utilisez l’extension, elle envoie seulement le numéro de licence, le numéro de cette installation et un secret aléatoire émis pour elle ; la réponse indique si Pro est toujours actif ou, quand une licence a pris fin, donne celle qui l’a remplacée dans votre compte. Elle télécharge aussi les clés publiques avec lesquelles elle vérifie ces réponses. Elle n’envoie jamais rien de ce que vous saisissez, collez ou ouvrez dans les outils, ni vos réglages, ni votre historique. Désactiver Pro dans les Réglages retire la licence de ce navigateur et libère l’installation sur le serveur.',
            'Connexion depuis ce site. Seules les pages de ce site peuvent parler à l’extension<!-- firefox -->, et pas dans Firefox : là, vous saisissez vous-même la clé de licence dans l’extension. Dans les autres navigateurs, lorsque<!-- /firefox --><!-- until-firefox -->. Lorsque<!-- /until-firefox --> vous êtes connecté et que vous connectez Pro depuis ici, la page demande à l’extension son numéro d’installation et si Pro est actif, et lui remet l’activation qu’elle a créée pour votre compte ; après un achat sans compte, elle lui remet la clé de licence qu’elle vient de vous afficher.',
            'Brouillons. Les fichiers brouillons sont conservés dans le stockage de l’extension, sur votre appareil. Avec l’application compagnon connectée, ils sont aussi conservés sous forme de fichiers dans son dossier sur votre ordinateur, sauf si vous le désactivez dans les Réglages. Si vous y activez la synchronisation Chrome, Chrome les copie via votre compte Google sur vos autres ordinateurs ; cette copie reste entre vous et Google, et nous ne la recevons pas. Dans Microsoft Edge, c’est la synchronisation propre à Edge qui les copie, via votre compte Microsoft ; cette copie reste entre vous et Microsoft.<!-- firefox --> Dans Firefox, c’est la synchronisation Firefox qui les copie, via votre compte Mozilla ; cette copie reste entre vous et Mozilla.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'À quoi servent les autorisations de l’extension',
          paragraphs: [
            'Chaque autorisation n’est utilisée que pour la fonction indiquée ici. Les facultatives ne sont demandées que lorsque vous activez cette fonction, et peuvent être retirées ; ce qu’elles lisent n’est jamais envoyé à nous ni à personne d’autre.',
          ],
          items: [
            'storage : conserve vos réglages et votre travail dans l’extension, sur votre appareil ; avec la synchronisation du navigateur lui-même (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->), seulement les brouillons, et seulement si vous l’activez ;',
            'search : envoie une recherche saisie dans le nouvel onglet au moteur de recherche choisi dans <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->votre navigateur<!-- /firefox --> ;',
            'topSites et favicon (optionnelles) : les vignettes Les plus visités et les icônes des sites<!-- firefox --> ; Firefox n’a pas d’autorisation favicon, et les vignettes y affichent des lettres<!-- /firefox --> ;',
            'history (optionnelle) : les vignettes Ouverts récemment ; l’extension ne modifie jamais votre historique ;',
            'sessions et tabs (optionnelles) : les vignettes Fermés récemment, de cet appareil uniquement ;',
            'tabs (optionnelle) affiche aussi les titres et les adresses de vos onglets ouverts quand vous créez un projet à partir d’eux et cliquez sur le bouton qui les affiche ; seuls ceux que vous choisissez sont conservés, sur votre appareil ;',
            'tabGroups (optionnelle) : garde les onglets de chaque projet dans un groupe d’onglets à son nom et à sa couleur, et crée un projet à partir d’un groupe ; pour cela, l’extension lit les noms et les couleurs des groupes ;',
            'activeTab (optionnelle) : enregistre dans un projet l’onglet où vous êtes ; l’extension lit l’adresse et le titre du seul onglet sur lequel vous avez cliqué sur son bouton de la barre d’outils, et ne les conserve que si vous choisissez ou créez un projet ;',

            'nativeMessaging (facultatif) : dialoguer avec l’application compagnon sur votre ordinateur, pour vos projets et le terminal ; demandé quand vous la connectez ;',
            '<!-- firefox -->accès à devtab.dev (facultatif, dans Firefox) : envoyer votre licence à notre serveur de licences quand vous activez Pro ;<!-- /firefox -->',
            'remplacement de la page du nouvel onglet : l’extension affiche sa page de démarrage dans chaque nouvel onglet.',
          ],
        },
        {
          heading:
            'Chrome Web Store : Limited Use (utilisation limitée)<!-- firefox -->. Firefox Add-ons : collecte de données<!-- /firefox -->',
          paragraphs: [
            'L’utilisation des informations reçues grâce aux autorisations de l’extension respecte la Chrome Web Store User Data Policy, y compris ses exigences de Limited Use. Nous utilisons ces informations uniquement pour fournir les fonctions décrites ci-dessus ; nous ne les vendons pas, ne les transférons pas à des tiers sauf si ces fonctions, la sécurité ou la loi l’exigent, ne les utilisons pas pour la publicité ni pour évaluer la solvabilité ou accorder des prêts. Aucune personne ne les lit.',
            '<!-- firefox -->La version pour Firefox déclare à Mozilla qu’elle n’exige aucune donnée sur vous. La seule catégorie qu’elle peut envoyer est ce que Mozilla appelle les informations d’authentification : votre licence Pro, et seulement si vous activez Pro et l’autorisez quand Firefox vous le demande.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'L’application compagnon',
          paragraphs: [
            'L’application compagnon s’exécute sur votre ordinateur et ne parle qu’à l’extension, via la messagerie native <!-- until-firefox -->de Chrome<!-- /until-firefox --><!-- firefox -->du navigateur<!-- /firefox -->. Elle ne nous envoie rien sur vous ni sur vos projets : quand vous faites un push ou un fetch, c’est votre propre git qui parle à votre dépôt distant, comme toujours.',
            'Une fois par jour, l’application compagnon demande à releases.giglabo.com, ou à GitHub en l’absence de réponse, s’il existe une version plus récente de l’application, et la télécharge le cas échéant. La requête ne contient aucune information sur vous, vos projets ou votre ordinateur : ni version, ni système, ni numéro d’installation, ni cookie, ni jeton ; ces services voient l’adresse IP de votre ordinateur et l’heure de la requête. Vous pouvez désactiver cela avec devtab update mode off. Les versions antérieures à la 0.2.0 ne demandent rien.',
            'Elle n’ouvre que les dépôts que vous ajoutez et les fichiers que vous ouvrez vous-même avec elle, et ne modifie les fichiers que là où vous autorisez l’écriture. L’historique local de vos fichiers et les copies qu’elle fait avant une modification restent dans son dossier sur votre ordinateur.',
            'Le terminal est désactivé tant que vous ne l’autorisez pas. L’extension peut alors ouvrir des shells sur votre ordinateur : elle transmet ce que vous tapez dans le terminal et affiche ce que les programmes impriment. L’application compagnon garde en mémoire la sortie récente de chaque session afin qu’un onglet fermé puisse la réafficher. Rien de cela ne nous est envoyé.',
          ],
          items: [],
        },
        {
          heading: 'Votre compte sur ce site',
          paragraphs: [
            'Vous n’avez besoin d’un compte que pour Pro : pour l’essai gratuit et pour gérer un achat. Si vous achetez sans vous connecter, nous en ouvrons un pour l’adresse e-mail avec laquelle vous payez. Pour celui-ci, nous conservons :',
          ],
          items: [
            'votre adresse e-mail et la façon dont vous vous connectez ; avec Google, le nom et l’adresse que Google transmet ;',
            'la date de création du compte et celle de la dernière connexion ;',
            'vos sessions de connexion, avec l’adresse IP et le navigateur d’où elles viennent, et un journal des événements de connexion, tenu par notre service de connexion.',
          ],
        },
        {
          heading: 'Achats',
          paragraphs: [
            'Pro est vendu par Link, un service de Stripe, qui encaisse les paiements. Les données de votre carte, votre adresse de facturation et votre pays restent chez Stripe, jamais chez nous. Nous n’envoyons à Stripe qu’un nombre aléatoire pour la page de paiement, le prix que vous avez choisi, la langue de la page de paiement, les adresses vers lesquelles vous renvoyer sur notre site et, si vous êtes connecté, l’adresse e-mail de votre compte. Tout le reste, vous le saisissez vous-même chez Stripe.',
            'De Stripe, nous conservons le numéro de client qui relie votre compte à vos paiements, afin que vous puissiez gérer l’abonnement, ainsi que les événements de paiement, qui contiennent votre adresse e-mail, pendant 90 jours.',
          ],
          items: [],
        },
        {
          heading: 'Licences',
          paragraphs: [
            'Pour chaque licence, nous conservons son numéro et à qui elle appartient, les nombres aléatoires des installations activées avec elle, et la date de la dernière activation et de la dernière vérification de chacune. Nous ne conservons rien sur la façon dont vous utilisez les outils. Les clés de licence ne sont stockées que sous forme de hachages. Notre serveur de licences ne stocke pas les adresses IP ; il les garde en mémoire quelques minutes pour limiter la fréquence des appels d’une même adresse.',
            'Pour un essai gratuit, nous conservons aussi un hash de l’adresse e-mail, à partir duquel l’adresse ne peut pas être lue, afin que chaque adresse n’ait droit qu’à un essai. Il reste quand le compte est supprimé.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            'Nous envoyons les e-mails dont vous avez besoin : pour vous connecter ou définir un mot de passe, après un achat, et au sujet de votre abonnement ou de votre essai. Ils passent par notre service de messagerie.',
          ],
          items: [],
        },
        {
          heading: 'Avis après la suppression de l’extension',
          paragraphs: [
            'Lorsque vous supprimez l’extension, <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->le navigateur<!-- /firefox --> ouvre une page de ce site. Son adresse contient le numéro de version de l’extension et votre système d’exploitation (macOS, Windows, Linux ou ChromeOS), et rien d’autre sur vous ou votre installation.<!-- firefox --> Depuis Firefox, elle ne contient ni l’un ni l’autre : le formulaire de cette page ne les envoie donc pas.<!-- /firefox -->',
            'Sur cette page, vous pouvez répondre à quelques questions sur la raison de la suppression ; toutes sont facultatives. Si vous envoyez le formulaire, vos réponses, votre commentaire, l’adresse e-mail que vous pouvez laisser, la langue de la page, la version de l’extension, votre système d’exploitation, le nom et la version de votre navigateur, votre adresse IP et l’heure sont envoyés par e-mail, via notre service de messagerie, aux personnes qui font DevTab.Dev. Nous les utilisons uniquement pour comprendre ce qui n’a pas fonctionné et, si vous avez laissé une adresse, pour vous répondre ; l’adresse n’est ajoutée à aucune liste de diffusion.',
            'Avant l’envoi du formulaire, Cloudflare Turnstile vérifie que vous n’êtes pas un robot. Il s’exécute dans un cadre de Cloudflare sur cette page, et notre serveur confirme sa réponse auprès de Cloudflare en lui transmettant votre adresse IP.',
            'Nous ne conservons pas les réponses dans notre base de données : elles n’existent que sous la forme des e-mails que reçoit l’équipe. Le journal de notre serveur ne garde qu’un numéro de requête et le nombre d’e-mails envoyés. Aucune durée de conservation n’est encore fixée pour ces e-mails ; pour faire supprimer le vôtre, écrivez à {email}.',
          ],
          items: [],
        },
        {
          heading: 'Statistiques et cookies',
          paragraphs: [
            'Ce site peut utiliser Google Analytics 4, qui peut être chargé via Google Tag Manager, pour compter les visites. Tant que vous n’autorisez pas les statistiques, il ne reçoit que des pings sans cookie, sans identifiant. Les visiteurs de l’UE sont interrogés d’abord ; pour savoir si vous en êtes, le site interroge notre propre serveur, qui ne répond que par oui ou par non. La politique relative aux cookies énumère chaque cookie et chaque valeur stockée, et vous pouvez y modifier votre choix.',
            'Notre propre comptage des visites. Sans cookie, ce site compte aussi sur son propre serveur comment ses pages sont utilisées : quelle version de la page d’accueil a été affichée, jusqu’où une page a été lue, lesquelles de ses parties ont été atteintes, si le film a été lancé et quel bouton vers <!-- until-firefox -->le Chrome Web Store<!-- /until-firefox --><!-- firefox -->une boutique d’extensions<!-- /firefox --> a été pressé. Chacun de ces événements ne nomme que cela, la page et sa langue, le site qui renvoyait vers elle (son nom, pas l’adresse), la campagne indiquée dans le lien, le pays et si l’appareil est un téléphone, une tablette ou un ordinateur. Seule la visite de la page qui s’ouvre après la suppression de l’extension nomme aussi votre système d’exploitation, tiré de l’adresse de cette page<!-- firefox -->, sauf si vous venez de Firefox<!-- /firefox -->. Un événement ne porte ni adresse IP, ni cookie, ni identifiant, et ne peut être relié ni à vous ni à vos autres visites. Ces événements sont conservés 30 jours dans les journaux de notre serveur. Pour vous montrer la même version de la page d’accueil à chaque visite, votre navigateur retient laquelle c’était (devtab-hero, dans le stockage local) ; la campagne du lien par lequel vous êtes venu est retenue jusqu’à la fermeture de l’onglet (devtab-visit, dans le stockage de session).',
            'Brouillons sur ce site. La page des brouillons conserve les fichiers brouillons que vous y écrivez dans le stockage de votre navigateur pour ce site, sur votre appareil ; ils ne sont jamais envoyés ni à nous ni à personne d’autre. Cette page ne charge ni analyse ni script d’un autre site. Supprimez-les sur cette page, ou en effaçant les données de ce site dans votre navigateur.',
          ],
          items: [],
        },
        {
          heading: 'Pourquoi nous pouvons utiliser vos données',
          paragraphs: ['Au titre du RGPD, nous nous appuyons sur :'],
          items: [
            'l’exécution de notre contrat avec vous : votre compte, vos achats, vos licences et les e-mails qu’ils nécessitent ;',
            'votre consentement : les statistiques, que vous pouvez retirer à tout moment ;',
            'nos intérêts légitimes : assurer la sécurité des services, limiter les abus et compter, sans identifiants, comment ce site est utilisé ;',
            'les obligations légales : conserver les justificatifs d’achat aussi longtemps que le droit fiscal l’exige.',
          ],
        },
        {
          heading: 'Qui d’autre les traite',
          paragraphs: ['Nous utilisons ces services, chacun uniquement pour sa part :'],
          items: [
            'Supabase : notre base de données et la connexion ;',
            'Google : la connexion avec Google si vous la choisissez, et Google Analytics et Google Tag Manager si vous les autorisez ;',
            'Stripe (et Link, lorsque Stripe vend l’abonnement) : les paiements ;',
            'Cloudflare : la vérification anti-robot (Turnstile) du formulaire après la suppression de l’extension ;',
            'notre hébergeur, notre service de messagerie et des sauvegardes chiffrées.',
          ],
        },
        {
          heading: 'Combien de temps nous les conservons',
          paragraphs: [
            'Votre compte et vos licences, tant que vous gardez le compte ; les événements de paiement, 90 jours ; les justificatifs d’achat, aussi longtemps que la loi l’exige ; les e-mails d’avis après la suppression de l’extension, sans durée fixée pour l’instant. Ce que l’extension et l’application compagnon stockent reste sur votre ordinateur jusqu’à ce que vous le supprimiez.',
          ],
          items: [],
        },
        {
          heading: 'Vos droits',
          paragraphs: [
            'Vous pouvez nous demander une copie de vos données, les faire corriger ou supprimer, en restreindre l’usage ou vous y opposer, et les recevoir dans un format portable ; vous pouvez retirer un consentement à tout moment. Pour supprimer votre compte et ses données, écrivez à {email} depuis l’adresse du compte : nous le supprimons sous 30 jours, sauf les justificatifs d’achat que la loi nous oblige à conserver et le hash que laisse un essai gratuit. Ce que l’extension et l’application compagnon stockent sur votre ordinateur, vous pouvez le supprimer vous-même, dans leurs réglages ou en les retirant. Vous pouvez aussi déposer une plainte auprès d’une autorité de protection des données.',
          ],
          items: [],
        },
        {
          heading: 'Sécurité',
          paragraphs: [
            'Tout ce que nous échangeons transite par HTTPS. Nous collectons le moins possible, ne vendons rien et ne partageons de données avec aucun annonceur ni courtier en données.',
          ],
          items: [],
        },
        {
          heading: 'Enfants',
          paragraphs: [
            'DevTab.Dev est un outil pour les développeurs de logiciels et ne s’adresse pas aux enfants de moins de 16 ans. Nous ne collectons pas sciemment leurs données ; si vous pensez qu’un enfant nous a transmis des données, écrivez à {email} et nous les supprimerons.',
          ],
          items: [],
        },
        {
          heading: 'Modifications de cette politique',
          paragraphs: [
            'Nous pouvons mettre à jour cette politique ; la date en haut indique quand elle a changé pour la dernière fois. Cette politique est rédigée en anglais ; les traductions sont fournies pour votre commodité, et le texte anglais prévaut.',
          ],
          items: [],
        },
      ],
    },
    cookies: {
      title: 'Politique relative aux cookies',
      description: 'Les cookies et données stockées que ce site utilise, et comment choisir.',
      heading: 'Politique relative aux cookies',
      updated: 'Dernière mise à jour : décembre 2026',
      intro:
        'Cette page explique quels cookies et données stockées similaires ce site utilise, pourquoi, et comment vous pouvez choisir ce que vous autorisez.',
      whatTitle: 'Que sont les cookies ?',
      whatText:
        'Les cookies sont de petits fichiers qu’un site web conserve dans votre navigateur. Ce site conserve aussi quelques valeurs dans le stockage local de votre navigateur, qui fonctionne de la même façon pour vous, donc cette page les compte aussi.',
      categoriesTitle: 'Les catégories',
      categories: {
        essential:
          'Nécessaires au fonctionnement du site : connexion, achat, et mémorisation des choix que vous faites ici, comme le thème et ce consentement. Ils ne peuvent pas être désactivés et ne sont déposés que lorsque vous utilisez ce qui en a besoin.',
        analytics:
          'Nous permettent de compter les visites et de voir quelles pages sont lues, afin d’améliorer le site. Nous utilisons Google Analytics 4, qui peut être chargé via Google Tag Manager. Tant que vous ne les autorisez pas, il ne reçoit que des pings sans cookie, sans identifiant.',
        marketing:
          'Permettraient à des partenaires de vous montrer des publicités pertinentes. Ce site n’en affiche aucune et ne dépose actuellement aucun de ces cookies.',
        personalization:
          'Permettraient au site de mémoriser davantage de vos préférences. Ce site ne dépose actuellement aucun de ces cookies.',
      },
      listTitle: 'Ce que nous stockons',
      tableName: 'Nom',
      tablePurpose: 'Finalité',
      tableDuration: 'Durée',
      tableCategory: 'Catégorie',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Votre choix sur cette page ou dans la bannière (stockage local)',
          duration: 'Jusqu’à ce que vous l’effaciez',
          category: 'Essentiels',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'Le thème que vous avez choisi dans l’en-tête (stockage local)',
          duration: 'Jusqu’à ce que vous l’effaciez',
          category: 'Essentiels',
        },
        codeFont: {
          name: 'devtab-code-font',
          purpose: 'La police et la taille du code que vous avez choisies dans l’en-tête (stockage local)',
          duration: 'Jusqu’à ce que vous l’effaciez',
          category: 'Essentiels',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Vous garde connecté à votre compte',
          duration: 'Jusqu’à votre déconnexion',
          category: 'Essentiels',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose:
            'Termine la connexion ou la création d’un nouveau mot de passe depuis l’e-mail que nous avons envoyé',
          duration: '1 heure',
          category: 'Essentiels',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Affiche votre clé de licence après un achat sans compte',
          duration: '1 jour',
          category: 'Essentiels',
        },
        hero: {
          name: 'devtab-hero, devtab-visit',
          purpose:
            'Quelle version de la page d’accueil vous est montrée, pour qu’elle reste la même (stockage local), et la campagne du lien par lequel vous êtes venu (stockage de session) ; aucun identifiant, jamais un cookie',
          duration: 'Jusqu’à ce que vous l’effaciez ; devtab-visit jusqu’à la fermeture de l’onglet',
          category: 'Statistiques',
        },
        scratches: {
          name: 'devtab-scratches',
          purpose: 'Les brouillons que vous gardez sur la page des brouillons (IndexedDB) ; jamais envoyés nulle part',
          duration: 'Jusqu’à ce que vous les supprimiez',
          category: 'Essentiels',
        },
        turnstile: {
          name: 'Cloudflare Turnstile',
          purpose:
            'Vérifie que vous n’êtes pas un robot avant l’envoi du formulaire après la suppression de l’extension ; il s’exécute dans un cadre de challenges.cloudflare.com, et ce site ne dépose aucun cookie pour lui. Ce que Cloudflare conserve dans ce cadre relève de la politique de confidentialité de Cloudflare',
          duration: 'Fixée par Cloudflare',
          category: 'Essentiels',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (aussi via Google Tag Manager) : distingue les visites, uniquement si vous autorisez les statistiques',
          duration: '2 ans',
          category: 'Statistiques',
        },
      },
      manageTitle: 'Votre choix',
      manageText:
        'Modifiez à tout moment ici ce que vous autorisez. Vous pouvez aussi supprimer les cookies et les données stockées dans les paramètres de votre navigateur.',
      manageNone: 'Ce site n’utilise ni statistiques ni publicité : il n’y a rien à choisir.',
      manageNoScript: 'Le choix nécessite JavaScript, qui est désactivé dans ce navigateur.',
      contactTitle: 'Questions',
      contactText: 'Si vous avez une question sur les cookies de ce site, écrivez-nous.',
    },
    /**
     * The scratches page, /scratches/ (src/pages/[...locale]/scratches/index.astro; docs/pages.md, "Scratches"): the
     * extension's scratches in the page, kept in this browser only. `size`: {size} megabytes, one decimal; `facts`:
     * {count} scratches, {chars} characters, {languages} the editor's languages (their own names). The scratches' own
     * words are the extension's, in the page's language.
     */
    scratches: {
      title: 'Bloc-notes de code et notes dans le navigateur',
      description:
        'Brouillons rapides pour code et notes dans le navigateur : coloration syntaxique, enregistrement à la frappe, téléchargement. Rien n’est envoyé, sans compte.',
      nav: 'Brouillons',
      heading: 'Brouillons',
      lead: 'Des fichiers brouillons pour le code et les notes, directement dans cette page : les mêmes brouillons que dans l’extension DevTab.Dev, avec son éditeur. Créez-en un dans un langage, tapez, et il s’enregistre au fur et à mesure.',
      privacyTitle: 'Ils restent dans ce navigateur.',
      privacy:
        'Vos brouillons sont conservés dans le stockage de ce navigateur pour ce site, sur votre appareil. Ils ne sont jamais envoyés ni à nous ni à personne d’autre, et cette page ne charge ni analyse ni script d’un autre site. Effacer les données de ce site dans votre navigateur les supprime : téléchargez un brouillon pour en garder une copie.',
      boxHeading: 'Vos brouillons',
      open: 'Ouvrir les brouillons',
      size: 'Ouvrir un brouillon télécharge l’éditeur une seule fois : {size} Mo. Votre navigateur le garde pour votre prochaine visite.',
      loading: 'Chargement des brouillons…',
      failed: 'Les brouillons n’ont pas pu être chargés. L’extension a les mêmes brouillons.',
      unsupported:
        'Ce navigateur ne peut pas exécuter l’éditeur : il lui faut WebAssembly et WebGL 2. L’extension a les mêmes brouillons.',
      noScript: 'Les brouillons ont besoin de JavaScript, désactivé dans ce navigateur.',
      howTitle: 'Comment ça marche',
      how: [
        'Nouveau brouillon demande un langage ; le brouillon s’ouvre aussitôt, nommé d’après lui.',
        'Il s’enregistre seul peu après que vous avez cessé de taper, quand vous le quittez, et avec ⌘S ou Ctrl+S.',
        'Depuis sa barre, renommez-le, changez son langage, téléchargez-le en fichier ou supprimez-le.',
        'Ouvrez cette page dans un second onglet, et elle suit les modifications faites dans le premier.',
      ],
      factsTitle: 'Ce que peut contenir un brouillon',
      facts:
        'Jusqu’à {count} brouillons, de {chars} caractères au plus chacun. Coloration syntaxique pour {languages} ; tout le reste est du texte brut.',
      extensionTitle: 'Dans l’extension',
      extension:
        'L’extension a les mêmes brouillons dans chaque nouvel onglet, hors ligne. Avec son application compagnon, ils sont aussi conservés en fichiers sur votre ordinateur, et la synchronisation du navigateur lui-même (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->) peut les porter sur vos autres ordinateurs. Les brouillons de cette page et ceux de l’extension sont séparés pour l’instant.',
      licences: 'Licences tierces du code de l’éditeur',
    },
    firefox: {
      title: 'Nouvel onglet Firefox avec terminal et git',
      description:
        'DevTab.Dev pour Firefox : terminal, vos projets git et 40+ outils hors ligne dans chaque nouvel onglet. Installation et différences avec Chrome.',
      nav: 'DevTab.Dev pour Firefox',
      heading: 'Un nouvel onglet pour Firefox avec un terminal, git et 40+ outils',
      lead: 'DevTab.Dev transforme le nouvel onglet de Firefox en espace de travail pour les développeurs : votre propre shell, les modifications de vos projets git et des outils qui fonctionnent hors ligne. Les fonctions sont les mêmes que dans Chrome, aux quelques différences ci-dessous près.',
      button: 'Ajouter à Firefox',
      needs: 'Gratuit. Firefox 153 ou version ultérieure sur macOS, Linux ou Windows.',
      setUpTitle: 'Mise en place',
      setUp: [
        {
          title: 'Ajoutez l’extension',
          body: 'Ajoutez-la depuis Firefox Add-ons et ouvrez un nouvel onglet. Firefox demande une fois s’il faut conserver la page de nouvel onglet : conservez-la. Les outils fonctionnent aussitôt.',
        },
        {
          title: 'Installez l’app compagnon pour le terminal et les projets',
          body: 'C’est un programme gratuit pour macOS et Linux, et une préversion pour Windows. Lancez Firefox une fois avant de l’installer. Pour Firefox, il faut la version 0.3.0 ou ultérieure : si vous en avez une plus ancienne, mettez-la à jour et exécutez devtab init.',
          link: 'Installer l’app compagnon',
        },
        {
          title: 'Connectez-la',
          body: 'Ouvrez Projets et cliquez sur Connecter l’app compagnon. Firefox demande une fois si DevTab.Dev peut communiquer avec elle. Si vous utilisez aussi DevTab.Dev dans un autre navigateur, choisissez si Firefox a ses propres projets ou les mêmes.',
          link: 'Premiers pas',
        },
      ],
      haveTitle: 'Ce que vous avez dans Firefox',
      have: {
        terminal: {
          title: 'Un terminal',
          body: 'Votre propre shell dans un onglet Firefox : lancez git, npm ou ssh, et cliquez sur un chemin dans la sortie pour ouvrir le fichier.',
          link: 'Comment fonctionne le terminal',
        },
        projects: {
          title: 'Vos projets git',
          body: 'Ouvrez un dépôt de votre ordinateur : lisez le diff, validez les parties voulues et parcourez les branches, le log et blame.',
          link: 'Comment fonctionnent les projets',
        },
        compare: {
          title: 'Deux textes côte à côte',
          body: 'Comparez deux fichiers ou deux textes dans un véritable éditeur, avec coloration syntaxique, et modifiez l’un ou l’autre côté.',
          link: 'Essayer la comparaison ici',
        },
        tools: {
          title: '40+ outils, hors ligne',
          body: 'Ils s’exécutent dans Firefox : ce que vous collez reste donc sur votre ordinateur. Parmi eux :',
          link: 'Tous les outils',
        },
      },
      differsTitle: 'Ce qui diffère de Chrome',
      differs: [
        'Pro s’active avec votre clé de licence. Ce site ne peut pas parler à une extension dans Firefox, la connexion avec votre compte n’y est donc pas proposée. Firefox vous demande votre accord avant que la clé parte vers notre serveur.',
        'Les fichiers brouillons peuvent suivre sur vos autres ordinateurs avec la synchronisation Firefox, si vous l’activez : il faut un compte Mozilla qui synchronise les modules complémentaires.',
        'DevTab.Dev ne fonctionne pas dans les fenêtres de navigation privée.',
        'Quand vous collez depuis un menu ou un bouton, Firefox affiche d’abord son propre bouton « Coller ». Le raccourci pour coller fonctionne sans lui.',
        'Un fichier ouvert depuis le disque dans Comparer du code est enregistré comme un téléchargement. Les fichiers de vos projets sont enregistrés à leur place, par l’app compagnon.',
        'Les vignettes de la page de démarrage affichent des lettres au lieu des icônes des sites, et l’outil couleur n’a pas de pipette : Firefox n’offre ni l’un ni l’autre aux extensions.',
      ],
      reachTitle: 'Quel Firefox atteint l’app compagnon',
      reach:
        'Les outils, la comparaison et les brouillons fonctionnent dans tous les Firefox. Le terminal et les projets dépendent de la provenance de votre Firefox :',
      reachFrom: 'Votre Firefox',
      reachWorks: 'Terminal et projets',
      reachRows: [
        {
          from: 'Programme d’installation de Mozilla, sur macOS et Windows',
          works: 'Oui',
        },
        {
          from: 'Un paquet deb ou rpm, sous Linux',
          works: 'Oui',
        },
        {
          from: 'Le Snap fourni avec Ubuntu',
          works: 'Oui. Ubuntu demande une fois si Firefox peut la lancer : choisissez Autoriser',
        },
        {
          from: 'Flatpak',
          works: 'Non',
        },
        {
          from: 'Microsoft Store',
          works: 'Non. Utilisez le programme d’installation de Mozilla',
        },
      ],
      reachLink: 'Si Firefox ne trouve pas l’app compagnon',
      privacyTitle: 'Ce qui sort de Firefox',
      privacy:
        'Rien de ce que vous saisissez, collez ou ouvrez dans les outils, et l’extension ne contient aucune mesure d’audience. Elle ne contacte que devtab.dev : pour la liste des formules Pro, et avec votre licence si vous activez Pro. Avec l’app compagnon, elle communique sur votre ordinateur, pas par le réseau.',
      privacyLink: 'Ce qui reste sur votre ordinateur, en détail',
      questionsTitle: 'Questions',
      questions: [
        {
          q: 'Comment retrouver la page de nouvel onglet de Firefox ?',
          a: 'Ouvrez about:addons et désactivez DevTab.Dev, ou supprimez-le. Firefox affiche de nouveau sa propre page.',
        },
        {
          q: 'Puis-je l’utiliser à la fois dans Chrome et dans Firefox ?',
          a: 'Oui. Chaque navigateur a ses projets, ses brouillons et ses réglages, et une seule app compagnon sert les deux.',
        },
        {
          q: 'Me faut-il une deuxième licence Pro pour Firefox ?',
          a: 'Non. Une licence fonctionne dans trois navigateurs à la fois, et Firefox compte pour l’un d’eux. Saisissez la même clé sur la page Pro de l’extension.',
        },
        {
          q: 'Fonctionne-t-il dans Firefox pour Android ?',
          a: 'Non. DevTab.Dev est destiné à Firefox sur ordinateur.',
        },
      ],
      endTitle: 'Ouvrez un nouvel onglet et essayez',
      endBody: 'Gratuit, aucun compte nécessaire.',
    },
  },
  legal: {
    label: 'Mentions légales',
    related: 'À lire aussi',
  },
  consent: {
    label: 'Paramètres des cookies',
    title: 'Paramètres des cookies',
    text: 'Nous utilisons des cookies pour voir comment le site est utilisé et l’améliorer. Choisissez ceux que vous autorisez.',
    acceptAll: 'Tout accepter',
    rejectAll: 'Tout refuser',
    customise: 'Personnaliser',
    save: 'Enregistrer mon choix',
    saved: 'Votre choix est enregistré.',
    policy: 'Politique relative aux cookies',
    settings: 'Paramètres des cookies',
    alwaysActive: 'Toujours actifs',
    categories: {
      essential: {
        name: 'Essentiels',
        description: 'Nécessaires au fonctionnement du site. Ils ne peuvent pas être désactivés.',
      },
      analytics: { name: 'Statistiques', description: 'Nous aident à voir comment les visiteurs utilisent le site.' },
      marketing: { name: 'Marketing', description: 'Serviraient à des publicités pertinentes. Aucun pour l’instant.' },
      personalization: {
        name: 'Personnalisation',
        description: 'Mémoriseraient davantage de vos préférences. Aucun pour l’instant.',
      },
    },
  },
  // Working translation (landing-copy), awaiting the owner.
  landing: {
    nav: {
      label: 'Principal',
      menu: 'Menu',
      features: 'Fonctionnalités',
      how: 'Fonctionnement',
      review: 'Revue',
      pro: 'Pro',
      getExtension: 'Ajouter à Chrome',
    },
    hero: {
      badge: 'Extension Chrome',
      badgeFirefox: 'Pour Chrome, Edge et Firefox',
      badgeNote: 'préversion',
      title1: 'Des outils de développeur',
      title2: 'dans chaque nouvel onglet,',
      title3: 'même hors ligne.',
      sub: 'JSON, JWT, Base64, hachages, expressions régulières, diffs et des dizaines d’autres outils s’ouvrent avec l’onglet. Comparez du code dans un vrai éditeur et passez en revue les modifications que vos agents de code ont faites dans vos dépôts locaux.',
      ctaPrimary: 'Ajouter à Chrome',
      ctaSecondary: 'Voir les outils',
      imageAlt: 'Le terminal dans un onglet Chrome, avec l’outil JWT ouvert par-dessus',
      stats: [
        { value: '40+', label: 'outils' },
        { value: '6', label: 'langues' },
        { value: '0', label: 'serveur nécessaire' },
      ],
    },
    /**
     * The hero's variants on the home pages that run its experiment (src/lib/heroExperiment.ts; English only, the
     * other languages show `hero`): two lines of the title, the second in the accent, and the line under it. Drafts
     * awaiting the owner.
     */
    heroVariants: {
      'projects-git-terminal': {
        title1: 'Vos projets locaux,',
        title2: 'git et un terminal :',
        title3: 'dans votre navigateur.',
        sub: 'Quand votre agent de code a fini, relisez ce qu’il a modifié, corrigez une ligne, lancez les tests et faites un commit, sur les fichiers de votre disque, sans ouvrir d’IDE. Et 40+ outils de développement hors ligne.',
      },
      projects: {
        title1: 'Vos projets locaux,',
        title2: 'directement dans votre navigateur.',
        sub: 'Relisez ce que votre agent de code a modifié, corrigez une ligne, faites un commit et lancez les tests dans un vrai terminal, sans ouvrir d’IDE. Et 40+ outils de développement hors ligne.',
      },
      inside: {
        title1: 'Code, git et terminal :',
        title2: 'dans votre navigateur.',
        sub: 'Pour les projets de votre disque : diff, commit, branches, Git log et un vrai terminal. S’ouvre avec chaque nouvel onglet.',
      },
      actions: {
        title1: 'Relire. Commiter. Lancer.',
        title2: 'Dans votre navigateur.',
        sub: 'Code, git et terminal pour vos dépôts locaux, sans ouvrir d’IDE.',
      },
      agent: {
        title1: 'Votre agent a écrit le code.',
        title2: 'Vérifiez-le dans votre navigateur.',
        sub: 'Diff, commit et un vrai terminal pour les projets de votre disque.',
      },
    },
    soon: 'Bientôt dans le Chrome Web Store',
    tools: {
      label: 'Dans l’extension',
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
      all: 'Voir les 40+ outils',
    },
    features: {
      eyebrow: 'Fonctionnalités',
      title1: 'Tout ce dont un développeur a besoin,',
      title2: 'à un onglet de distance.',
      body: 'DevTab.Dev remplace la page du nouvel onglet par un espace de travail de développeur : des outils hors ligne, un éditeur pour comparer du code, vos projets locaux et un terminal.',
      items: [
        {
          label: 'Hors ligne',
          title: 'Fonctionne sans réseau',
          body: 'Chaque outil s’exécute dans le navigateur. Rien de ce que vous saisissez, collez ou ouvrez n’est envoyé quelque part.',
        },
        {
          label: 'Revue',
          title: 'Voyez ce que vos agents ont modifié',
          body: 'Avec l’app compagnon sur macOS, Linux ou Windows (préversion) : les modifications de vos dépôts, les commits, les branches et l’historique de chaque fichier.',
        },
        {
          label: 'Rapide',
          title: 'S’ouvre avec l’onglet',
          body: 'Collez du texte dans le nouvel onglet et DevTab.Dev ouvre l’outil qui convient. Ou cherchez un outil et appuyez sur Entrée.',
        },
        {
          label: 'Privé',
          title: 'Aucun compte nécessaire',
          body: 'Les 40+ outils sont gratuits et complets, sans compte. Pro ajoute l’historique, les options enregistrées et plus encore.',
        },
      ],
    },
    how: {
      eyebrow: 'Comment ça marche',
      title1: 'Trois étapes',
      titleEm: 'vers un flux de travail',
      title2: 'plus serein.',
      body: 'Installez l’extension, ouvrez un nouvel onglet et connectez l’app compagnon quand vous voulez aussi vos projets.',
      steps: [
        {
          title: 'Installez l’extension',
          body: 'Ajoutez-la depuis le Chrome Web Store<!-- firefox -->, Microsoft Edge Add-ons ou Firefox Add-ons<!-- /firefox -->. Elle ne demande aucun accès aux sites que vous visitez.',
          imageAlt: 'Le nouvel onglet après l’installation : cherchez un outil ou collez du texte',
        },
        {
          title: 'Ouvrez un nouvel onglet',
          body: 'Les outils sont là. Cherchez-en un, ou collez du texte et laissez DevTab.Dev choisir l’outil.',
          imageAlt: 'Les outils dans un nouvel onglet',
        },
        {
          title: 'Relisez avant de valider',
          body: 'Installez l’app compagnon sur macOS, Linux ou Windows (préversion) et voyez les modifications de vos dépôts locaux avant de les valider.',
          imageAlt: 'Revue des modifications d’un projet avant le commit',
        },
      ],
    },
    review: {
      eyebrow: 'Revue',
      title1: 'Chaque modification de l’agent,',
      title2: 'avant que vous la validiez.',
      body: 'Projets affiche vos dépôts git locaux dans le navigateur : les fichiers, ce qui a changé, les commits, les branches et l’historique. L’app compagnon les lit sur votre ordinateur ; rien ne le quitte.',
      points: [
        'Diffs côte à côte et en ligne dans un vrai éditeur',
        'Validez, faites un pull et changez de branche depuis le navigateur',
        'Git log, blame et historique de n’importe quelles lignes',
      ],
      imageAlt: 'Deux versions d’un fichier côte à côte',
    },
    compare: {
      eyebrow: 'Text Diff',
      title1: 'Comparez du code',
      title2: 'dans votre navigateur.',
      body: 'L’éditeur de l’extension, sur sa propre page : collez deux versions, voyez chaque modification côte à côte, puis ouvrez-le dans toute la fenêtre. Rien à installer ; ce que vous collez reste dans votre navigateur.',
      button: 'Ouvrir Text Diff',
      note: 'Gratuit · sans installation · sans compte',
    },
    companion: {
      eyebrow: 'App compagnon',
      title1: 'Vos projets et un terminal,',
      title2: 'depuis votre ordinateur.',
      body: 'L’app compagnon est un programme gratuit qui donne à l’extension vos dépôts locaux et un terminal. Elle tourne sur votre ordinateur et n’ouvre aucun port réseau.',
      command: 'Sous macOS et Linux, une seule commande l’installe et la configure :',
      preview: 'préversion',
      download: 'Télécharger pour {system}, {processor}',
      install: 'Comment l’installer',
      checksums: 'Sommes de contrôle',
      version: 'Version {version}',
    },
    plans: {
      eyebrow: 'Formules',
      title1: 'Gratuit pour commencer,',
      title2: 'Pro quand il vous en faut plus.',
      body: 'Chaque outil reste gratuit et complet. Pro garde la trace de votre travail et vous fait gagner des étapes. Les prix sont sur la page des formules.',
      freeName: 'Free',
      freeNote: 'Tous les outils, sans limite de durée',
      freeFeatures: [
        'Les 40+ outils, chaque fonction en entier',
        'Comparez du code côte à côte',
        'Aucun compte nécessaire',
      ],
      proName: 'Pro',
      proBadge: 'Essai gratuit',
      proNote: 'Votre travail retenu',
      proFeatures: [
        'Historique des outils et options enregistrées',
        'Profils d’éditeur pour chaque projet',
        'Sessions de terminal qui continuent de tourner',
      ],
      cta: 'Voir les formules',
    },
    cta: {
      eyebrow: 'Pour commencer',
      title1: 'Faites travailler',
      titleEm: 'le nouvel onglet',
      title2: 'pour vous.',
      body: 'Ajoutez DevTab.Dev à Chrome<!-- firefox -->, Edge ou Firefox<!-- /firefox --> et ouvrez un nouvel onglet.',
      soonBody: 'DevTab.Dev est en route vers le Chrome Web Store.',
      button: 'Ajouter à Chrome',
      note: 'Gratuit, aucun compte nécessaire',
    },
    footer: {
      tagline: 'Des outils de développeur dans chaque nouvel onglet.',
      status: 'Tous les outils fonctionnent hors ligne',
      product: 'Produit',
      install: 'Installer',
      account: 'Compte',
      openSource: 'Open source',
      repoExtension: 'Extension',
      companion: 'Télécharger l’app compagnon',
      repoCompanion: 'Application compagnon',
      repoWebsite: 'Site web',
      thirdParty: 'Licences tierces',
      fonts: 'Licences des polices',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. Tous droits réservés.',
    },
  },
  tools: {
    draft: 'Brouillon',
    draftNote: 'Cette page est un brouillon : son texte attend d’être approuvé et peut changer.',
    settingsTable: {
      setting: 'Réglage',
      does: 'Ce qu’il fait',
      values: 'Valeurs',
      default: 'Par défaut',
    },
    on: 'Activé',
    off: 'Désactivé',
    machineDefault: 'Comme sur votre ordinateur',
    range: 'de {min} à {max}',
    textUpTo: 'Texte, jusqu’à {max} caractères',
    listUpTo: 'Une liste de {max} au plus',
    limits: {
      MAX_INPUT: 'Saisie : jusqu’à {value} caractères.',
      LIVE_INPUT: 'Résultat à chaque modification : jusqu’à {value} caractères.',
      MAX_DEPTH: 'Imbrication : jusqu’à {value} niveaux.',
      MAX_TOKEN: 'Jeton : jusqu’à {value} caractères.',
      LIVE_CHARS: 'Résultat à chaque modification : jusqu’à {value} caractères.',
      LIVE_INPUT_CHARS: 'Résultat à chaque modification : jusqu’à {value} caractères.',
      LIVE_BYTES: 'Résultat à chaque modification : jusqu’à {value} octets.',
      LIVE_ENTRIES: 'Résultat à chaque modification : une liste de {value} entrées au plus.',
      LIVE_TOTAL: 'Généré à chaque modification : jusqu’à {value} caractères au total.',
      MAX_INPUT_CHARS: 'Saisie : jusqu’à {value} caractères.',
      MAX_INPUT_BYTES: 'Saisie : jusqu’à {value} octets.',
      MAX_TEXT: 'Texte : jusqu’à {value} caractères.',
      MAX_TEXT_INPUT: 'Saisie de texte : jusqu’à {value} caractères.',
      MAX_HEX_INPUT: 'Saisie hexadécimale : jusqu’à {value} caractères.',
      MAX_PARSE_INPUT: 'Adresse à analyser : jusqu’à {value} caractères.',
      MAX_DOCUMENT: 'Document : jusqu’à {value} caractères.',
      MAX_SCHEMA: 'Schéma : jusqu’à {value} caractères.',
      MAX_QUERY: 'Requête : jusqu’à {value} caractères.',
      MAX_PATTERN: 'Motif : jusqu’à {value} caractères.',
      MAX_NAME: 'Nom : jusqu’à {value} caractères.',
      MAX_FIELD: 'Bloc, adresse ou plage : jusqu’à {value} caractères.',
      MAX_LIST_CHARS: 'Liste : jusqu’à {value} caractères.',
      MAX_HASH_CHARS: 'Hash à vérifier : jusqu’à {value} caractères.',
      MAX_RESULT: 'Résultat d’un remplacement : jusqu’à {value} caractères.',
      MAX_COPY: 'Copie de toutes les valeurs ou de tous les chemins : jusqu’à {value} caractères.',
      MAX_VISIBLE: 'Texte visible : les {value} premiers caractères.',
      MAX_FILE_BYTES: 'Fichier : jusqu’à {value} octets.',
      MAX_TEXT_BYTES: 'Fichier texte : jusqu’à {value} octets.',
      MAX_IMAGE_BYTES: 'Fichier image : jusqu’à {value} octets.',
      MAX_SVG_BYTES: 'Fichier SVG : jusqu’à {value} octets.',
      MAX_OUTPUT: 'Sortie : jusqu’à {value} octets.',
      MAX_KEPT_INPUT: 'Historique : une saisie de {value} octets au plus est conservée.',
      MAX_PASSWORD_BYTES: 'Mot de passe : jusqu’à {value} octets.',
      MAX_SALT_BYTES: 'Sel : jusqu’à {value} octets.',
      MAX_SECRET_BYTES: 'Secret : jusqu’à {value} octets.',
      MAX_SHOWN_BYTES: 'Octets affichés sur une ligne : jusqu’à {value} ; la copie les prend tous.',
      MAX_NESTING: 'Imbrication : jusqu’à {value} niveaux.',
      MAX_PREVIEW_PIXELS: 'Aperçu : une image de {value} pixels au plus.',
      MAX_SOURCE_PIXELS: 'Image source : jusqu’à {value} pixels.',
      MAX_OUTPUT_PIXELS: 'Image résultat : jusqu’à {value} pixels.',
      MAX_SIDE: 'Image à lire : le plus grand côté est réduit à {value} pixels.',
      MAX_PNG_SIDE: 'PNG : jusqu’à {value} pixels par côté.',
      MAX_FILES: 'Fichiers à la fois : jusqu’à {value}.',
      MAX_ZONES: 'Fuseaux horaires dans la liste : jusqu’à {value}.',
      MAX_ROWS: 'Tableau : jusqu’à {value} lignes affichées.',
      MAX_TABLE_ROWS: 'Tableau : jusqu’à {value} lignes affichées.',
      MAX_PARAM_ROWS: 'Paramètres de requête affichés : jusqu’à {value}.',
      MAX_COPY_ROWS: 'Copie d’un découpage entier : jusqu’à {value} sous-réseaux.',
      MAX_NODES: 'Valeurs sélectionnées à une étape d’une requête : jusqu’à {value}.',
      MAX_REFERENCED: 'Schémas référencés : jusqu’à {value}.',
      MAX_VIOLATIONS: 'Violations trouvées : jusqu’à {value}.',
      MAX_ENUM: 'Un enum : jusqu’à {value} valeurs différentes.',
      MAX_KEYS: 'Clés lues à la fois : jusqu’à {value}.',
      MAX_RSA_BITS: 'Clé RSA : jusqu’à {value} bits.',
      MAX_WORDS: 'Mots : jusqu’à {value}.',
      MAX_SENTENCES: 'Phrases : jusqu’à {value}.',
      MAX_PARAGRAPHS: 'Paragraphes : jusqu’à {value}.',
      MAX_DIGITS: 'Chiffres dans un champ : jusqu’à {value}.',
      MIN_RADIX: 'Plus petite base : {value}.',
      MAX_RADIX: 'Plus grande base : {value}.',
      WORD_LIST_SIZE: 'Liste de mots : {value} mots.',
      MAX_MATCHES: 'Correspondances trouvées : jusqu’à {value}.',
      MAX_ENTRIES: 'Liste : jusqu’à {value} entrées.',
      MAX_COUNT: 'Identifiants à la fois : jusqu’à {value}.',
      MAX_CERTIFICATES: 'Certificats dans une saisie : jusqu’à {value}.',
      MAX_BLOCKS: 'Blocs PEM examinés dans un texte : jusqu’à {value}.',
      TIMEOUT_MS: 'Durée d’exécution : jusqu’à {value} ms.',
      LONG_TIMEOUT_MS: 'Durée d’exécution si on la laisse durer plus longtemps : jusqu’à {value} ms.',
      SETTLE_MS: 'Un texte plus long est traité {value} ms après la dernière modification.',
      'LIMITS.maxLines': 'Texte : jusqu’à {value} lignes.',
      'LIMITS.maxChars': 'Texte : jusqu’à {value} caractères.',
      'LIMITS.liveLines': 'Résultat à chaque modification : jusqu’à {value} lignes.',
      'LIMITS.liveChars': 'Résultat à chaque modification : jusqu’à {value} caractères.',
    },
    offline: 'L’outil fonctionne hors ligne. Rien de ce que vous saisissez, collez ou ouvrez n’est envoyé nulle part.',
    historyKeeps: 'Avec Pro, l’historique conserve : {records}',
    historyNever: 'Il ne conserve jamais : {never}',
    newTab: 'Collez dans le champ d’un nouvel onglet : quand DevTab.Dev reconnaît le texte, il ouvre cet outil.',
    shortcut: 'Raccourci clavier : {keys}.',
    checked: 'Vérifié avec DevTab.Dev {version}.',
    video: 'Vidéo : {title}, {seconds} s, sans son.',
    videoPending:
      'La vidéo de cet outil est en cours de réalisation. Les étapes ci-dessous disent ce qu’elle montrera.',
    subtitles: 'Sous-titres',
    play: 'Lire la vidéo',
    shot: 'Image d’une étape : {title}.',
    shotPending: 'L’image de cette étape est en cours de réalisation.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Fil d’Ariane',
      home: 'Accueil',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Formatage et validation',
      encoding: 'Encodage',
      converters: 'Convertisseurs',
      security: 'Sécurité et cryptographie',
      text: 'Texte',
      web: 'Web',
      'time-numbers': 'Temps et nombres',
      generators: 'Générateurs',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Catégorie : {category}',
    allTools: 'Tous les outils',
    /**
     * The live tool on a tool page (docs/live-tools.md): its section's heading and note, the static example shown
     * until the tool is on the page (and without script), the labels of a worked example's input and result where the
     * tool's field has no name of its own, and the line with the store button under the tool.
     */
    live: {
      heading: 'Essayez-le ici',
      note: 'Le même outil que dans l’extension, qui fonctionne dans cette page : ce que vous collez reste dans votre navigateur.',
      example: 'Exemple',
      input: 'Entrée',
      result: 'Résultat',
      loading: 'Chargement de l’outil…',
      more: 'Dans chaque nouvel onglet, hors ligne, avec 40+ autres outils. Gratuit, sans compte.',
      licences: 'Licences tierces du code de l’outil',
      expand: 'Agrandir',
      expandHint: 'Afficher l’outil dans toute la fenêtre',
      collapse: 'Réduire',
      collapseHint: 'Revenir à la page (Échap)',
      fold: 'Masquer',
      foldHint: 'Replier l’outil en une bande : son contenu est conservé',
      unfold: 'Afficher',
      unfoldHint: 'Afficher de nouveau l’outil',
    },
    compare: {
      lead: 'L’original à gauche, le texte modifié à droite : la même page de comparaison que dans l’extension. Ouvrez ou collez vos propres textes, ou cliquez sur le crayon au-dessus d’un côté pour le modifier, et la comparaison suit pendant que vous tapez.',
      open: 'Comparer ici',
      size: 'Télécharge l’éditeur une seule fois : {size} Mo. Votre navigateur le conserve pour votre prochaine visite.',
      loading: 'Chargement de l’éditeur…',
      failed: 'L’éditeur ne s’est pas chargé. L’extension propose la même comparaison.',
      unsupported:
        'Ce navigateur ne peut pas exécuter l’éditeur : il requiert WebGL 2. L’extension propose la même comparaison.',
      licences: 'Licences tierces du code de l’éditeur',
    },
    /** "In the guide" on a tool page: the guide's pages about the tool (src/lib/tools/guide.ts). */
    guide: {
      heading: 'Dans le guide',
      topics: {
        tools: { title: 'Outils', reason: 'Comment ouvrir un outil, son historique et ce qui est gratuit.' },
        privacy: {
          title: 'Confidentialité et données',
          reason: 'Ce qui reste sur votre ordinateur et ce qui atteint notre serveur.',
        },
        pro: { title: 'Pro', reason: 'Les options mémorisées et l’historique de vos outils.' },
        projects: { title: 'Projets', reason: 'Vos dépôts, leurs modifications et diffs, avec le companion.' },
      },
    },
    /** /tools/: the tool pages by category. */
    index: {
      names: { 'text-diff': 'Text Diff — comparer du code' },
      crumb: 'Outils',
      title: 'Outils de développeur par catégorie',
      description:
        'Les outils de DevTab.Dev, extension pour Chrome, Edge et Firefox, par catégorie : formatage, encodage, convertisseurs, crypto, texte, web, temps, générateurs.',
      heading: 'Outils',
      lead: 'Chaque outil qui a sa propre page, par catégorie : ce qu’il fait, ses réglages et ses limites, lus dans son code.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    // Working translation of the English, awaiting the owner.
    nav: 'Documentation',
    label: 'Documentation',
    menu: 'Pages de la documentation',
    previous: 'Précédent',
    next: 'Suivant',
    support: 'Assistance',
    help: 'Aide',
    /** A film of the guide on its page, and the Video guide (src/lib/docs/films.ts): `steps` folds its captions as text. */
    film: {
      film: 'Vidéo',
      next: 'Suite',
      undo: 'Comment l’annuler',
      steps: 'Les étapes par écrit',
      playFrom: 'Lire à partir de {time}',
      length: 'Durée',
      pro: 'Pro',
      sections: {
        install: 'Installation',
        start: 'La page d’accueil',
        tools: 'Outils',
        projects: 'Projets',
        files: 'Fichiers et éditeur',
        scratches: 'Brouillons',
        compare: 'Comparer du code',
        git: 'Modifications et commits',
        log: 'Git log et branches',
        history: 'Historique local',
        terminal: 'Terminal',
        settings: 'Paramètres',
        pro: 'Pro',
      },
    },
  },
  notFound: {
    title: 'Page introuvable',
    description: 'Il n’y a aucune page à cette adresse.',
    heading: 'Page introuvable',
    message: 'Il n’y a aucune page à cette adresse.',
    home: 'Aller à la page d’accueil',
    tools: 'Tous les outils',
  },
} satisfies Messages;
