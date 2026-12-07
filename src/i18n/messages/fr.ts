/**
 * French. Keys are English's (`messages/en.ts`), the strings are French.
 * A working translation of the working English texts (README.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import en, { type Messages } from './en.ts';

export default {
  language: { name: 'Français' },
  site: {
    name: wordmark,
    skipToContent: 'Aller au contenu',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'Sur cette page',
    themeSystem: 'Thème : celui du système. Passer au clair',
    themeLight: 'Thème : clair. Passer au sombre',
    themeDark: 'Thème : sombre. Passer à celui du système',
    languageSwitch: 'Langue',
  },
  pages: {
    home: {
      title: wordmark,
      description: 'Une extension Chrome pour comparer du code et en faire la revue.',
    },
    pro: {
      title: 'Formules Pro',
      description: 'Les formules Pro et leurs prix.',
      heading: 'Formules Pro',
      listLabel: 'Formules Pro',
      perMonth: 'par mois',
      perYear: 'par an',
      // English placeholder: awaits its working translation (D55).
      once: 'once',
      plusVat: '+ VAT',
      perMemberMonth: 'par membre et par mois',
      perMemberYear: 'par membre et par an',
      fromMembers: '{price} chacun à partir de {count} membres',
      teamsHeading: 'Pour les équipes',
      teamsIntro:
        'Un seul abonnement pour toute l’équipe. Invitez les membres par e-mail ; chacun connecte ses propres navigateurs.',
      free: 'Gratuit',
      freeNote: 'Gratuit pour toujours',
      choose: 'Choisir {name}',
      soon: 'Bientôt',
      notOpen: 'Les achats ne sont pas encore ouverts.',
      trial: 'Essayez Pro gratuitement pendant {days} jours. Aucune carte requise.',
      trialStart: 'Commencer l’essai gratuit',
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
      keyNote: 'Vous pouvez toujours saisir plutôt votre clé de licence dans l’extension.',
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
      errorMembers: 'Choisissez entre {min} et 1000 membres.',
      errorSignedOut: 'Vous n’êtes plus connecté. Reconnectez-vous pour acheter.',
      errorGuestOff: 'L’achat sans compte n’est pas disponible pour le moment. Connectez-vous pour acheter.',
      errorPayments: 'Impossible de lancer le paiement. Réessayez plus tard.',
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
      expired: 'Ce paiement a expiré avant d’être réglé.',
      done: 'Merci ! Votre licence est active.',
      keyLabel: 'Votre clé de licence',
      keyNote:
        'Copiez-la maintenant : elle n’est affichée qu’une fois. Vous pouvez la saisir dans l’extension au lieu de connecter celle-ci.',
      keyHint: 'Votre clé de licence se termine par {hint}.',
      connect: 'Connecter l’extension',
      connectNote: 'Connectez l’extension de ce navigateur à votre compte ; elle n’aura alors besoin d’aucune clé.',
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
    terms: {
      title: 'Conditions d’utilisation',
      description:
        'Conditions d’utilisation de DevTab.Dev, de son application compagnon et du site : formules, essai, licences, résiliation, remboursements, responsabilité.',
      heading: 'Conditions d’utilisation',
      updated: 'Dernière mise à jour : 1er décembre 2026',
      intro:
        'Bienvenue sur DevTab.Dev, fourni par {operator}. En installant ou en utilisant l’extension Chrome DevTab.Dev, son application compagnon ou ce site, vous acceptez les présentes conditions. Si vous ne les acceptez pas, veuillez ne pas les utiliser.',
      sections: [
        {
          heading: 'Ce qu’est DevTab.Dev',
          paragraphs: ['DevTab.Dev est une extension Chrome qui propose :'],
          items: [
            'des outils pour développeurs dans la page Nouvel onglet, qui fonctionnent hors ligne, dans votre navigateur ;',
            'une application compagnon facultative sur votre ordinateur, qui montre les modifications que les agents de programmation apportent à vos dépôts, à relire avant de valider ;',
            'Pro, un abonnement payant qui ajoute de la mémoire aux outils : leur historique et son archive, les options enregistrées, et la copie automatique après la génération.',
          ],
        },
        {
          heading: 'Formules et prix',
          paragraphs: [
            'Chaque outil est gratuit et fonctionne pleinement, sans compte. Pro est un abonnement payé au mois ou à l’année ; les formules d’équipe se paient par membre.',
            'La page des formules et la page de paiement affichent les prix en vigueur, la période de facturation et les taxes applicables. Le prix que vous voyez au paiement est le prix que vous payez.',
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
            'Acheter et gérer Pro nécessite un compte sur ce site ; l’extension elle-même n’en demande aucun. Lorsque c’est proposé, vous pouvez acheter sans compte, et nous vous envoyons alors par e-mail un lien pour en ouvrir un.',
            'Gardez vos identifiants de connexion pour vous : vous êtes responsable de ce qui est fait avec votre compte. Nous pouvons suspendre ou fermer un compte qui enfreint les présentes conditions.',
          ],
          items: [],
        },
        {
          heading: 'Clés de licence',
          paragraphs: [
            'Un achat vous donne une clé de licence qui active Pro dans l’extension. Une licence fonctionne dans un nombre limité de navigateurs à la fois ; vous pouvez libérer un navigateur depuis l’extension ou votre compte.',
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
            'Les paiements sont traités par Stripe ; nous ne voyons ni ne stockons jamais les données de votre carte. La page de paiement indique qui vous vend l’abonnement et, lorsque c’est Stripe qui le vend, ses conditions s’appliquent à la vente, aux reçus et à l’assistance pour les paiements.',
          ],
          items: [],
        },
        {
          heading: 'Renouvellement et résiliation',
          paragraphs: [
            'Un abonnement se renouvelle à la fin de chaque période jusqu’à ce que vous le résiliiez. Vous pouvez le résilier à tout moment depuis votre compte ; Pro reste actif jusqu’à la fin de la période que vous avez payée.',
            'Lorsque Pro prend fin, rien de ce que vous avez enregistré dans l’extension n’est supprimé.',
          ],
          items: [],
        },
        {
          heading: 'Remboursements',
          paragraphs: [
            'Pro est un contenu numérique fourni dès que vous payez. Au paiement, vous acceptez que la fourniture commence immédiatement et reconnaissez que vous perdez alors votre droit de rétractation (directive 2011/83/UE, article 16, point m ; en Allemagne, § 356(5) BGB). Les paiements ne sont donc pas remboursés une fois qu’une période a commencé.',
            'Cela n’affecte pas vos droits légaux si Pro ne fonctionne pas comme décrit. Écrivez-nous à {email} et nous corrigerons le problème ou vous rembourserons.',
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
      updated: 'Dernière mise à jour : 1er décembre 2026',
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
            'L’extension ne demande aucun accès aux sites que vous visitez. Si vous l’autorisez, elle lit vos sites les plus visités et leurs icônes pour les afficher dans le nouvel onglet ; cela reste sur votre appareil.',
            'Formules Pro. Dans la version gratuite, l’extension télécharge la liste des formules Pro depuis notre serveur uniquement lorsque vous appuyez sur Voir les formules ou Réessayer ; avec Pro, elle actualise aussi la liste lorsque vous ouvrez les Paramètres et que la liste date de plus d’un jour. La requête ne contient rien sur vous ni sur ce que vous faites dans les outils ; votre navigateur n’ajoute que ce qu’il ajoute à toute requête (votre adresse IP, ainsi que le nom et la version du navigateur).',
            'Licence Pro. Lorsque vous activez Pro, l’extension envoie à notre serveur de licences la clé de licence que vous avez saisie et un nombre aléatoire qu’elle crée pour cette installation, afin de confirmer l’achat. Ensuite, environ une fois par semaine tant que vous utilisez l’extension, elle n’envoie que le numéro de licence, ce numéro d’installation et un secret aléatoire émis pour elle. Elle n’envoie jamais rien de ce que vous saisissez, collez ou ouvrez dans les outils, ni vos paramètres, ni votre historique. Désactiver Pro dans les Paramètres retire la licence de ce navigateur et libère l’installation sur le serveur.',
          ],
          items: [],
        },
        {
          heading: 'L’application compagnon',
          paragraphs: [
            'L’application compagnon s’exécute sur votre ordinateur. Elle ne lit que les dépôts que vous lui déclarez, conserve leur historique local sur votre ordinateur et communique avec l’extension par la messagerie native de Chrome. Rien de ce qu’elle lit ne nous est envoyé. Lorsque vous faites un push depuis l’application, votre ordinateur communique avec votre propre dépôt distant git, comme git le fait toujours.',
          ],
          items: [],
        },
        {
          heading: 'Votre compte sur ce site',
          paragraphs: ['Vous n’avez besoin d’un compte que pour acheter et gérer Pro. Pour cela, nous conservons :'],
          items: [
            'votre adresse e-mail et la façon dont vous vous connectez ; avec Google, le nom et l’adresse que Google transmet ;',
            'la date de création du compte et celle de la dernière connexion ;',
            'vos sessions de connexion, avec l’adresse IP et le navigateur d’où elles viennent, et un journal des événements de connexion, tenu par notre service de connexion.',
          ],
        },
        {
          heading: 'Achats',
          paragraphs: [
            'Stripe encaisse les paiements. Les données de votre carte, votre adresse de facturation et votre pays restent chez Stripe, jamais chez nous. Nous n’envoyons à Stripe qu’un nombre aléatoire pour le paiement, le prix que vous avez choisi, la langue de la page de paiement et les adresses de notre site où vous ramener. Vous saisissez vous-même votre adresse e-mail et votre nom chez Stripe.',
            'De Stripe, nous conservons le numéro de client qui relie votre compte à vos paiements, afin que vous puissiez gérer l’abonnement, ainsi que les événements de paiement, qui contiennent votre adresse e-mail, pendant 90 jours.',
          ],
          items: [],
        },
        {
          heading: 'Licences',
          paragraphs: [
            'Pour chaque licence, nous conservons son numéro et à qui elle appartient, les nombres aléatoires des installations activées avec elle, et la date de la dernière activation et de la dernière vérification de chacune. Nous ne conservons rien sur la façon dont vous utilisez les outils. Les clés de licence ne sont stockées que sous forme de hachages. Notre serveur de licences ne stocke pas les adresses IP ; il les garde en mémoire quelques minutes pour limiter la fréquence des appels d’une même adresse.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            'Nous envoyons les e-mails dont vous avez besoin : pour vous connecter ou définir un mot de passe, avec votre clé de licence après un achat, et au sujet de votre abonnement. Ils passent par notre service de messagerie.',
          ],
          items: [],
        },
        {
          heading: 'Statistiques et cookies',
          paragraphs: [
            'Ce site peut utiliser Google Analytics 4 pour compter les visites. Tant que vous n’autorisez pas les statistiques, il ne reçoit que des pings sans cookie, sans identifiant. Les visiteurs de l’UE sont interrogés d’abord ; pour savoir si vous en êtes, le site interroge notre propre serveur, qui ne répond que par oui ou par non. La politique relative aux cookies énumère chaque cookie et chaque valeur stockée, et vous pouvez y modifier votre choix.',
          ],
          items: [],
        },
        {
          heading: 'Pourquoi nous pouvons utiliser vos données',
          paragraphs: ['Au titre du RGPD, nous nous appuyons sur :'],
          items: [
            'l’exécution de notre contrat avec vous : votre compte, vos achats, vos licences et les e-mails qu’ils nécessitent ;',
            'votre consentement : les statistiques, que vous pouvez retirer à tout moment ;',
            'nos intérêts légitimes : assurer la sécurité des services et limiter les abus ;',
            'les obligations légales : conserver les justificatifs d’achat aussi longtemps que le droit fiscal l’exige.',
          ],
        },
        {
          heading: 'Qui d’autre les traite',
          paragraphs: ['Nous utilisons ces services, chacun uniquement pour sa part :'],
          items: [
            'Supabase : notre base de données et la connexion ;',
            'Google : la connexion avec Google si vous la choisissez, et Google Analytics si vous l’autorisez ;',
            'Stripe (et Link, lorsque Stripe vend l’abonnement) : les paiements ;',
            'notre hébergeur, notre service de messagerie et des sauvegardes chiffrées.',
          ],
        },
        {
          heading: 'Combien de temps nous les conservons',
          paragraphs: [
            'Votre compte et vos licences, tant que vous gardez le compte ; les événements de paiement, 90 jours ; les justificatifs d’achat, aussi longtemps que la loi l’exige. Ce que l’extension et l’application compagnon stockent reste sur votre ordinateur jusqu’à ce que vous le supprimiez.',
          ],
          items: [],
        },
        {
          heading: 'Vos droits',
          paragraphs: [
            'Vous pouvez nous demander une copie de vos données, leur rectification ou leur effacement, la limitation de leur utilisation ou vous y opposer, et les recevoir dans un format portable ; vous pouvez retirer un consentement à tout moment. Pour supprimer votre compte, écrivez à {email}. Vous pouvez aussi introduire une réclamation auprès d’une autorité de protection des données.',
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
          heading: 'Modifications de cette politique',
          paragraphs: [
            'Nous pouvons mettre à jour cette politique ; la date en haut indique quand elle a changé pour la dernière fois. Cette politique est rédigée en anglais ; les traductions sont fournies pour votre commodité, et le texte anglais prévaut.',
          ],
          items: [],
        },
      ],
    },
    impressum: {
      title: 'Mentions légales',
      description:
        'Qui fournit DevTab.Dev et ce site, et comment nous joindre : nom, adresse, représentant et adresse de contact du fournisseur (Impressum).',
      heading: 'Mentions légales (Impressum)',
      provider: 'Fourni par',
      representedBy: 'Représenté par',
      contact: 'Contact',
      email: 'E-mail',
      website: 'Site web',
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
          'Nous permettent de compter les visites et de voir quelles pages sont lues, afin d’améliorer le site. Nous utilisons Google Analytics 4. Tant que vous ne les autorisez pas, il ne reçoit que des pings sans cookie, sans identifiant.',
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
        ga: {
          name: '_ga, _ga_*',
          purpose: 'Google Analytics 4 : distingue les visites, uniquement si vous autorisez les statistiques',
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
  // English placeholders until the owner's texts (en.ts, `landing`).
  landing: en.landing,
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
    /** /tools/: the tool pages by category. */
    index: {
      crumb: 'Outils',
      title: 'Outils de développeur par catégorie',
      description:
        'Les outils de DevTab.Dev, une extension Chrome pour développeurs, par catégorie : formatage, encodage, convertisseurs, crypto, texte, web, temps et générateurs.',
      heading: 'Outils',
      lead: 'Chaque outil qui a sa propre page, par catégorie : ce qu’il fait, ses réglages et ses limites, lus dans son code.',
    },
  },
  notFound: {
    title: 'Page introuvable',
    description: 'Il n’y a aucune page à cette adresse.',
    heading: 'Page introuvable',
    message: 'Il n’y a aucune page à cette adresse.',
    home: 'Aller à la page d’accueil',
  },
} satisfies Messages;
