/**
 * Spanish. Keys are English's (`messages/en.ts`), the strings are Spanish.
 * A working translation of the working English texts (README.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import type { Messages } from './en.ts';

export default {
  language: { name: 'Español' },
  site: {
    name: wordmark,
    skipToContent: 'Saltar al contenido',
    account: 'Cuenta',
    github: 'Código fuente en GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'En esta página',
    themeSystem: 'Tema: como el del sistema. Cambiar a claro',
    themeLight: 'Tema: claro. Cambiar a oscuro',
    themeDark: 'Tema: oscuro. Cambiar al del sistema',
    languageSwitch: 'Idioma',
  },
  pages: {
    home: {
      title: wordmark,
      description: 'Una extensión de Chrome para comparar y revisar código.',
    },
    pro: {
      title: 'Planes Pro',
      description: 'Los planes Pro y sus precios.',
      heading: 'Planes Pro',
      listLabel: 'Planes Pro',
      perMonth: 'al mes',
      perYear: 'al año',
      once: 'pago único',
      plusVat: '+ IVA',
      perMemberMonth: 'por miembro al mes',
      perMemberYear: 'por miembro al año',
      fromMembers: '{price} cada uno a partir de {count} miembros',
      teamsHeading: 'Para equipos',
      teamsIntro:
        'Una suscripción para todo el equipo. Invita a los miembros por correo; cada uno conecta sus propios navegadores.',
      free: 'Gratis',
      freeNote: 'Gratis para siempre',
      choose: 'Elegir plan {name}',
      soon: 'Próximamente',
      current: 'Tu plan',
      switch: 'Cambiar al plan {name}',
      included: 'Incluido en tu plan',
      notOpen: 'Las compras aún no están abiertas.',
      trial: 'Prueba Pro gratis durante {days} días. Sin tarjeta.',
      trialStart: 'Empezar la prueba gratuita',
      owned: 'Tienes Pro.',
      manage: 'Gestionar tu licencia',
      empty: 'Todavía no se ofrece ningún plan.',
      unavailable: 'No se pudieron cargar los planes. Inténtalo más tarde.',
    },
    signIn: {
      title: 'Iniciar sesión',
      description: 'Inicia sesión con tu dirección de correo electrónico.',
      heading: 'Iniciar sesión',
      intro: 'Te enviaremos un correo con un enlace para iniciar sesión y un código.',
      emailLabel: 'Correo electrónico',
      send: 'Enviar el correo',
      sent: 'Hemos enviado un enlace para iniciar sesión y un código a {email}.',
      sentNote: 'Abre el enlace en este navegador o introduce aquí el código.',
      codeLabel: 'Código',
      verify: 'Iniciar sesión',
      otherAddress: 'Usar otra dirección',
      signedIn: 'Has iniciado sesión como {email}.',
      signOut: 'Cerrar sesión',
      unavailable: 'Ahora mismo no se puede iniciar sesión.',
      or: 'o',
      google: 'Continuar con Google',
      passwordLabel: 'Contraseña',
      signInPassword: 'Iniciar sesión',
      forgot: '¿Olvidaste tu contraseña?',
      noAccount: '¿Aún no tienes cuenta?',
      signUp: 'Crear una cuenta',
      passwordChanged: 'Tu nueva contraseña se ha guardado.',
      errorEmail: 'Introduce una dirección de correo electrónico válida.',
      errorSend: 'No se pudo enviar el correo. Inténtalo más tarde.',
      errorCode: 'Este código no es correcto o ha caducado.',
      errorLink: 'Este enlace no ha funcionado. Introduce el código del correo.',
      errorRate: 'Demasiados intentos. Inténtalo más tarde.',
      errorCredentials: 'La dirección de correo electrónico o la contraseña no son correctas.',
      errorUnconfirmed:
        'Confirma primero tu dirección: abre el enlace o introduce el código del correo que te enviamos.',
      errorFailed: 'No se pudo iniciar sesión. Inténtalo más tarde.',
      errorGoogle: 'No se pudo iniciar sesión con Google. Inténtalo de nuevo o usa otra forma.',
      errorPasswordWeak: 'Esta contraseña es demasiado débil. Elige una más larga.',
      errorPasswordLong: 'Esta contraseña es demasiado larga: usa como máximo 72 caracteres.',
      errorPasswordMismatch: 'Las dos contraseñas no coinciden.',
      errorInvite: 'Este enlace ha caducado o ya se usó. Inicia sesión con la dirección con la que pagaste.',
    },
    signUp: {
      title: 'Crear una cuenta',
      description: 'Crea una cuenta con tu dirección de correo electrónico y una contraseña.',
      heading: 'Crear una cuenta',
      intro: 'Te enviaremos un correo para confirmar la dirección.',
      confirmLabel: 'Repite la contraseña',
      submit: 'Crear la cuenta',
      haveAccount: '¿Ya tienes cuenta?',
      signIn: 'Iniciar sesión',
      errorExists: 'Ya existe una cuenta con esta dirección. Inicia sesión.',
    },
    forgotPassword: {
      title: 'Olvidaste tu contraseña',
      description: 'Recibe un correo para establecer una nueva contraseña.',
      heading: 'Olvidaste tu contraseña',
      intro: 'Te enviaremos un correo con un enlace y un código para establecer una nueva contraseña.',
      sent: 'Si existe una cuenta con {email}, le hemos enviado un enlace y un código.',
      verify: 'Continuar',
      back: 'Volver a iniciar sesión',
      errorLink: 'Este enlace no ha funcionado. Introduce el código del correo o pide uno nuevo.',
    },
    resetPassword: {
      title: 'Establecer una nueva contraseña',
      description: 'Elige una nueva contraseña para tu cuenta.',
      heading: 'Establecer una nueva contraseña',
      intro: 'Elige una nueva contraseña para {email}.',
      passwordLabel: 'Nueva contraseña',
      confirmLabel: 'Repite la nueva contraseña',
      submit: 'Guardar la contraseña',
      expired:
        'Esta página solo funciona justo después de abrir el enlace, o introducir el código, de un correo para restablecer la contraseña.',
      again: 'Pedir un nuevo correo',
      errorSame: 'La nueva contraseña debe ser distinta de la anterior.',
      errorUpdate: 'No se pudo guardar la contraseña. Inténtalo más tarde.',
    },
    connect: {
      title: 'Conectar la extensión',
      description: 'Conecta la extensión de este navegador a tu cuenta.',
      heading: 'Conectar la extensión',
      working: 'Conectando la extensión en este navegador…',
      connected: 'Listo: la extensión de este navegador ya tiene tu licencia.',
      noExtension: 'La extensión no está instalada en este navegador, o su versión no puede conectarse.',
      noLicence: 'Tu cuenta todavía no tiene ninguna licencia activa.',
      seats: 'Tu licencia ya está activa en todos los navegadores que permite. Desconecta uno primero.',
      inactive: 'Tu licencia no está activa: la suscripción terminó o la clave se bloqueó.',
      failed: 'No se pudo conectar la extensión. Inténtalo de nuevo o introduce tu clave de licencia en la extensión.',
      keyNote: 'Siempre puedes introducir tu clave de licencia en la extensión.',
      plans: 'Ver los planes',
    },
    checkout: {
      title: 'Pago',
      description: 'Compra un plan, con cuenta o sin ella.',
      heading: 'Pago',
      membersLabel: 'Miembros',
      membersNote: 'Al menos {count}. Puedes cambiar el número en la página de pago y más adelante.',
      signedInAs: 'Compras como {email}: la licencia va a esta cuenta.',
      notYou: '¿No es usted?',
      pay: 'Continuar al pago',
      guestNote:
        'No necesitas cuenta: la página de pago te pide tu dirección de correo electrónico y la licencia va a la cuenta de esa dirección. Si aún no existe, te enviaremos un correo con un enlace para abrirla.',
      payGuest: 'Comprar sin cuenta',
      signInFirst: 'Inicia sesión para comprar: la licencia va a tu cuenta.',
      signInToBuy: 'Iniciar sesión para comprar',
      continueHeading: 'Al pago',
      continueNote: 'Te llevamos a la página de pago…',
      continue: 'Continuar al pago',
      notForSale: 'Este plan no se puede comprar ahora.',
      plans: 'Ver los planes',
      errorUnavailable: 'Este plan no se puede comprar ahora.',
      errorOwned: 'Ya tienes un plan de pago. Cámbialo en lugar de comprar otro.',
      errorMembers: 'Elige entre {min} y 1000 miembros.',
      errorSignedOut: 'Ya no tienes la sesión iniciada. Vuelve a iniciar sesión para comprar.',
      errorGuestOff: 'Ahora mismo no se puede comprar sin cuenta. Inicia sesión para comprar.',
      errorPayments: 'No se pudo iniciar el pago. Inténtalo más tarde.',
      modalLabel: 'Pago',
      modalClose: 'Cerrar',
      modalLoading: 'Cargando el formulario de pago…',
    },
    trial: {
      title: 'Prueba gratuita',
      description: 'Prueba Pro gratis, sin tarjeta.',
      heading: 'Prueba gratuita',
      intro: 'Prueba Pro gratis durante {days} días. Sin tarjeta, y no se cobra nada cuando termina.',
      signedInAs: 'La empiezas como {email}. Una prueba por dirección de correo electrónico.',
      start: 'Empezar la prueba gratuita',
      signInNote:
        'Inicia sesión para empezarla: la prueba pertenece a tu cuenta, una por dirección de correo electrónico.',
      signIn: 'Iniciar sesión para empezar',
      off: 'Ahora mismo no se ofrece ninguna prueba gratuita.',
      plans: 'Ver los planes',
      startedHeading: 'Tu prueba ha empezado',
      startedNote: 'Dura hasta el {date}.',
      keyLabel: 'Tu clave de licencia',
      keyNote: 'Cópiala ahora: solo se muestra una vez. Para conectar desde tu cuenta no hace falta clave.',
      connect: 'Conectar la extensión',
      errorUsed: 'Esta dirección de correo electrónico ya ha tenido una prueba gratuita.',
      errorNotEligible: 'La prueba gratuita es para quien aún no ha comprado una licencia.',
      errorSignedOut: 'Ya no tienes la sesión iniciada. Vuelve a iniciar sesión para empezar la prueba.',
      errorUnavailable: 'No se pudo empezar la prueba. Inténtalo más tarde.',
    },
    thanks: {
      title: 'Tu compra',
      description: 'Cómo fue tu compra.',
      heading: 'Tu compra',
      nothing:
        'Aquí no hay nada que mostrar. Abre esta página en el navegador en el que pagaste o inicia sesión con la dirección con la que pagaste.',
      open: 'Tu pago se está confirmando. Tarda unos segundos.',
      openGuest:
        'Cuando se complete, la licencia irá a la cuenta de la dirección con la que pagaste. Si aún no existe, te enviaremos un correo con un enlace para abrirla.',
      reload: 'Recargar la página',
      waiting: 'Esperando la confirmación del pago…',
      waitingSlow:
        'La confirmación está tardando más de lo normal. Recarga la página en un minuto; aquí estarán tu clave de licencia y los pasos para conectar la extensión.',
      handing: 'Activando Pro en DevTab.Dev en este navegador…',
      active: 'Pro ya está activo en DevTab.Dev.',
      hasLicence:
        'DevTab.Dev en este navegador ya tiene una licencia. Para usar esta, introduce la clave en la extensión.',
      expired: 'Este pago caducó antes de completarse.',
      done: '¡Gracias! Tu licencia está activa.',
      keyLabel: 'Tu clave de licencia',
      keyNote: 'Cópiala ahora: solo se muestra una vez. Puedes introducirla en la extensión en lugar de conectarla.',
      keyHint: 'Tu clave de licencia termina en {hint}.',
      connect: 'Conectar la extensión',
      connectNote: 'Conecta la extensión de este navegador a tu cuenta; así no necesitará clave.',
      setPassword: 'Establecer una contraseña',
      passwordNote:
        'Opcional: para iniciar sesión con contraseña la próxima vez. Siempre puedes iniciar sesión por correo.',
      invited:
        'Revisa tu correo: hemos enviado a la dirección con la que pagaste un enlace para abrir tu cuenta. Allí está la licencia, y también la conexión de la extensión.',
      existing:
        'La licencia está en tu cuenta. Inicia sesión con la dirección con la que pagaste para conectar la extensión.',
      signIn: 'Iniciar sesión',
      plans: 'Ver los planes',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Tus licencias',
      description: 'Tus licencias Pro y tu suscripción.',
      heading: 'Tus licencias',
      signedInAs: 'Sesión iniciada como {email}.',
      none: 'Esta cuenta no tiene licencias.',
      noneNote: '¿Compraste con otra dirección de correo? Cierra la sesión e inicia sesión con esa.',
      plans: 'Ver los planes',
      listLabel: 'Licencias',
      kindSubscription: 'Suscripción',
      kindLifetime: 'De por vida',
      kindTrial: 'Prueba gratuita',
      kindComplimentary: 'De cortesía',
      statusActive: 'Activa',
      statusEnded: 'Terminada',
      statusRevoked: 'Revocada',
      renews: 'Se renueva el {date}.',
      // English placeholder, to be translated.
      nextPlan: '{name} starts on {date}.',
      endsOn: 'Termina el {date}.',
      endedOn: 'Terminó el {date}.',
      trialEnds: 'La prueba termina el {date}.',
      noEnd: 'Sin fecha de fin.',
      lifetimeNote: 'Pagada una sola vez: no se renueva y no hay ninguna suscripción que gestionar.',
      trialNote: 'Una prueba termina sola: no hay nada que cancelar y no se cobra nada.',
      complimentaryNote: 'Concedida sin pago: no hay ninguna suscripción que gestionar.',
      key: 'Clave de licencia que termina en {hint}',
      portal: 'Gestionar la suscripción',
      portalNote:
        'Cambia el plan, cancela o reanuda, actualiza la tarjeta y consigue las facturas en la página del proveedor de pagos.',
      checkNow:
        'Los cambios llegan a la extensión en su próxima comprobación. Para verlos al instante, pulsa «Comprobar ahora» en la extensión.',
      continueHeading: 'Hacia tu suscripción',
      continueNote: 'Abriendo la página del proveedor de pagos…',
      continue: 'Continuar',
      errorNotFound: 'Esta licencia no está en tu cuenta.',
      errorNoProvider: 'Esta licencia no tiene ninguna suscripción que gestionar.',
      errorSignedOut: 'Ya no tienes la sesión iniciada. Inicia sesión de nuevo para gestionar tu suscripción.',
      errorUnavailable: 'No se pudo abrir la página del proveedor de pagos. Inténtalo más tarde.',
      errorLoad: 'No se pudieron cargar tus licencias. Inténtalo más tarde.',
      switchHeading: 'Cambiar al plan {name}',
      switchNow:
        'Hoy pagas el precio de {name}, menos la parte sin usar de tu plan actual. La página siguiente muestra el importe antes de que confirmes.',
      switchLater:
        '{name} empieza el {date}, cuando termine el tiempo que has pagado. Hoy no se cobra nada y no se devuelve nada.',
      switchLaterNoDate:
        '{name} empieza cuando termine el tiempo que has pagado. Hoy no se cobra nada y no se devuelve nada.',
      switchLifetime:
        'Pagas el precio de {name} una sola vez, menos la parte sin usar de tu plan actual. Después tu suscripción se cancela sola y no se te cobra nada más.',
      switchSame: '{name} es el plan que ya tienes.',
      switchNothing: 'Tienes {name}: no hay nada a lo que cambiar.',
      errorNotSubscription: 'Esta licencia no tiene una suscripción activa desde la que cambiar.',
    },
    terms: {
      title: 'Condiciones de uso',
      description:
        'Condiciones de uso de la extensión DevTab.Dev, su aplicación y este sitio web: planes, prueba gratuita, licencias, cancelación, reembolsos y responsabilidad.',
      heading: 'Condiciones de uso',
      updated: 'Última actualización: 11 de diciembre de 2026',
      intro:
        'Te damos la bienvenida a DevTab.Dev, ofrecido por {operator}. Al instalar o usar la extensión DevTab.Dev para Chrome, su aplicación complementaria o este sitio web, aceptas estas condiciones. Si no estás de acuerdo, por favor no los uses.',
      sections: [
        {
          heading: 'Qué es DevTab.Dev',
          paragraphs: ['DevTab.Dev es una extensión de Chrome con:'],
          items: [
            'herramientas para desarrolladores en la página de nueva pestaña, que funcionan sin conexión, en tu navegador;',

            // English placeholder, to be translated.
            'an optional companion app on your computer that gives the extension your local repositories (files, changes, commits) and a terminal;',

            // English placeholder, to be translated.
            'Pro, a paid plan that adds memory to the tools (their history, saved options) and more; the plans page lists it all.',
          ],
        },
        {
          heading: 'Planes y precios',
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
          heading: 'Prueba gratuita',
          paragraphs: [
            'Podemos ofrecer una prueba gratuita de Pro, sin tarjeta, durante el número de días que indica la página de planes. Se permite una prueba por dirección de correo electrónico y requiere una cuenta; no se ofrece después de una compra. Termina por sí sola y no se cobra nada.',
          ],
          items: [],
        },
        {
          heading: 'Tu cuenta',
          paragraphs: [
            // English placeholder, to be translated.
            'The extension needs no account. The free trial and managing Pro need one on this website. Where it is offered, you can buy without signing in: the licence goes to the account of the e-mail address you pay with, and if there is none, we open one and e-mail you a link to it.',
            'Mantén en secreto tus datos de inicio de sesión: eres responsable de lo que se haga con tu cuenta. Podemos suspender o cerrar una cuenta que incumpla estas condiciones.',
          ],
          items: [],
        },
        {
          heading: 'Claves de licencia',
          paragraphs: [
            // English placeholder, to be translated.
            'A purchase gives you a licence key that turns on Pro in the extension. A licence works in a limited number of browsers at a time; deactivating Pro in one of them in the extension frees its place.',
            'No publiques ni revendas tu clave. Podemos revocar una clave que se comparta públicamente, y una licencia termina cuando se reembolsa o se disputa su pago.',
          ],
          items: [],
        },
        {
          heading: 'Uso aceptable',
          paragraphs: ['Te comprometes a no:'],
          items: [
            'eludir la comprobación de licencia que activa Pro, ni ayudar a otros a hacerlo;',
            'usar DevTab.Dev para nada ilegal, dañino o engañoso;',
            'interferir con nuestros servidores ni con el uso que otras personas hacen de ellos, ni sobrecargarlos.',
          ],
        },
        {
          heading: 'Pagos',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, as the checkout shows before you pay. Link’s terms apply to the sale, the receipts and payment support, and your bank statement may name Link. We never see or store your card details.',
          ],
          items: [],
        },
        {
          heading: 'Renovación y cancelación',
          paragraphs: [
            // English placeholder, to be translated.
            'A subscription renews at the end of each period until you cancel it. You can cancel at any time from your account; Pro stays on until the end of the period you paid for. Lifetime does not renew: there is nothing to cancel.',
            'Cuando Pro termina, no se borra nada de lo que guardaste en la extensión.',
          ],
          items: [],
        },
        {
          heading: 'Reembolsos',
          paragraphs: [
            // English placeholder, to be translated.
            'If you are a consumer in the EU, the law may give you 14 days to withdraw from a purchase; these terms do not take that right away, and you are not asked to give it up at checkout. Beyond that, a period that has started is not refunded.',

            // English placeholder, to be translated.
            'If Pro does not work as described, write to us at {email} and we will put it right or refund you. You can also ask Link, which sold it, about a payment; in some cases Link refunds one itself.',
          ],
          items: [],
        },
        {
          heading: 'El código fuente y el nombre',
          paragraphs: [
            'El código fuente de la extensión se publica bajo la Fair Core License (FCL-1.0-ALv2). Estas condiciones no reducen los derechos que esa licencia concede sobre el código. El nombre DevTab.Dev y sus iconos no están licenciados: una compilación propia debe llevar un nombre propio.',
          ],
          items: [],
        },
        {
          heading: 'Tu contenido',
          paragraphs: [
            'Lo que escribes, pegas o abres en las herramientas, y tus repositorios, siguen siendo tuyos y se quedan en tu ordenador. No los recibimos; la política de privacidad explica lo que sí recibimos.',
          ],
          items: [],
        },
        {
          heading: 'Sin garantía y nuestra responsabilidad',
          paragraphs: [
            'Las herramientas y la revisión se ejecutan en tu ordenador; comprueba sus resultados antes de fiarte de ellos. DevTab.Dev se ofrece tal cual, sin más garantías que las que exige la ley.',
            'En la medida en que la ley lo permita, no somos responsables de la pérdida de datos, beneficios o negocio, ni de daños indirectos, y nuestra responsabilidad total se limita a lo que nos hayas pagado en los últimos 12 meses. Esto no limita la responsabilidad por dolo, negligencia grave, daños a la vida, la integridad física o la salud, ni en los casos en que la ley no permita un límite.',
          ],
          items: [],
        },
        {
          heading: 'Terminación',
          paragraphs: [
            'Puedes dejar de usar DevTab.Dev en cualquier momento. Podemos suspender o poner fin a tu acceso si incumples estas condiciones.',
          ],
          items: [],
        },
        {
          heading: 'Cambios en estas condiciones',
          paragraphs: [
            'Podemos modificar estas condiciones; la fecha de arriba indica cuándo cambiaron por última vez. Te avisaremos por correo electrónico de un cambio que afecte a una suscripción de pago antes de que se aplique.',
          ],
          items: [],
        },
        {
          heading: 'Legislación aplicable',
          paragraphs: [
            'Estas condiciones se rigen por las leyes de Alemania, sin tener en cuenta sus normas sobre conflicto de leyes. Si eres consumidor en la UE, conservas además la protección de las leyes imperativas de tu país.',
            'Estas condiciones están redactadas en inglés; las traducciones se ofrecen por comodidad y prevalece el texto en inglés.',
          ],
          items: [],
        },
        {
          heading: 'Contacto',
          paragraphs: ['Preguntas sobre estas condiciones: {email}, o {site}.'],
          items: [],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidad',
      description:
        'Qué recogen la extensión DevTab.Dev, su aplicación y este sitio web, para qué, dónde se guarda, durante cuánto tiempo y cómo ejercer tus derechos.',
      heading: 'Política de privacidad',
      updated: 'Última actualización: 11 de diciembre de 2026',
      intro:
        'DevTab.Dev está pensado para que tu trabajo se quede en tu ordenador. Esta política explica qué hacen con los datos la extensión, su aplicación complementaria y este sitio web, y lo poco que recibimos.',
      sections: [
        {
          heading: 'Quién es el responsable',
          paragraphs: [
            'El responsable del tratamiento de tus datos personales es {operator}. Escribe a {email} para cualquier asunto relacionado con esta política.',
          ],
          items: [],
        },
        {
          heading: 'La extensión',
          paragraphs: [
            'Las herramientas se ejecutan en tu navegador y nunca envían lo que escribes, pegas o abres en ellas. Tus ajustes, y el historial de las herramientas mientras lo mantengas activado, se guardan en el almacenamiento de la extensión en tu dispositivo; los secretos del historial se guardan solo cifrados con tu contraseña maestra. Puedes borrarlos en cualquier momento desde la extensión.',
            'La extensión no pide acceso a los sitios que visitas, no inyecta nada en las páginas web y no contiene código de analítica, publicidad ni seguimiento. Todo su código va empaquetado con ella; no carga código de internet.',

            // English placeholder, to be translated.
            'Pro plans. In the free version the extension downloads the list of Pro plans from our server only when you press See plans or Try again; with Pro it also refreshes the list when you open Settings and the list is older than a day. The request names at most the language the extension is shown in, and nothing else about you or what you do in the tools; your browser adds only what it adds to any request (your IP address and the browser’s name and version).',

            // English placeholder, to be translated.
            'Pro licence. When you activate Pro, the extension sends the licence key you entered and a random number it creates for this installation to our licence server, to confirm the purchase. After that, about once a week while you use the extension, it sends only the licence number, that installation number and a random secret issued for it; the answer says whether Pro is still on, or, when a licence has ended, gives the one that replaced it in your account. It also downloads the public keys it checks these answers with. It never sends anything you type, paste or open in the tools, your settings or your history. Deactivating Pro in Settings removes the licence from this browser and frees the installation on the server.',
            'Conexión desde este sitio web. Solo las páginas de este sitio web pueden hablar con la extensión. Cuando has iniciado sesión y conectas Pro desde aquí, la página le pide a la extensión su número de instalación y si Pro está activo, y le entrega la activación que creó para tu cuenta; tras una compra sin cuenta, le entrega la clave de licencia que acaba de mostrarte.',
            // English placeholder, to be translated.
            'Scratches. Scratch files are kept in the extension’s storage on your device. With the companion connected they are also kept as files in its folder on your computer, unless you turn that off in Settings. If you turn on Chrome sync for them there, Chrome copies them through your Google account to your other computers; that copy is between you and Google, and we do not receive it.',
          ],
          items: [],
        },
        {
          heading: 'Para qué sirven los permisos de la extensión',
          paragraphs: [
            // English placeholder, to be translated.
            'Each permission is used only for the feature named here. The optional ones are asked for only when you switch that feature on, and can be removed again; what they read is never sent to us or to anyone else.',
          ],
          items: [
            // English placeholder, to be translated.
            'storage: keeps your settings and your work in the extension on your device; with Chrome sync only the scratches, and only if you turn that on;',
            'search: envía una búsqueda que escribes en la nueva pestaña al buscador que elegiste en Chrome;',
            'topSites y favicon (opcionales): los mosaicos de Más visitados y los iconos de los sitios;',
            'history (opcional): los mosaicos de Abiertos recientemente; la extensión nunca modifica tu historial;',
            'sessions y tabs (opcionales): los mosaicos de Cerrados recientemente, solo de este dispositivo;',

            // English placeholder, to be translated.
            'nativeMessaging (optional): talking to the companion app on your computer, for your projects and the terminal; asked for when you connect it;',
            'sustituir la página de nueva pestaña: la extensión muestra su página de inicio en cada pestaña nueva.',
          ],
        },
        {
          heading: 'Chrome Web Store: Limited Use (uso limitado)',
          paragraphs: [
            'El uso de la información recibida a través de los permisos de la extensión cumple la Chrome Web Store User Data Policy, incluidos sus requisitos de Limited Use. Usamos esa información solo para ofrecer las funciones descritas arriba; no la vendemos, no la transferimos a terceros salvo lo necesario para esas funciones, por seguridad o por exigencia legal, no la usamos para publicidad ni para determinar la solvencia o para préstamos. Ninguna persona la lee.',
          ],
          items: [],
        },
        {
          heading: 'La aplicación complementaria',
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
          heading: 'Tu cuenta en este sitio web',
          paragraphs: [
            // English placeholder, to be translated.
            'You need an account only for Pro: for the free trial and to manage a purchase. If you buy without signing in, we open one for the e-mail address you pay with. For it we keep:',
          ],
          items: [
            'tu dirección de correo electrónico y cómo inicias sesión; con Google, el nombre y la dirección que Google transmite;',
            'cuándo se creó la cuenta y cuándo se inició sesión por última vez;',
            'tus sesiones de inicio de sesión, con la dirección IP y el navegador desde los que se abrieron, y un registro de los eventos de inicio de sesión, que lleva nuestro servicio de inicio de sesión.',
          ],
        },
        {
          heading: 'Compras',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, which takes the payments. Your card details, billing address and country stay with Stripe, never with us. We send Stripe only a random number for the checkout, the price you chose, the language of the checkout, the addresses to return you to our website and, if you are signed in, the e-mail address of your account. You enter anything else at Stripe yourself.',
            'De Stripe guardamos el número de cliente que vincula tu cuenta con tus pagos, para que puedas administrar la suscripción, y los eventos de pago, que incluyen tu dirección de correo electrónico, durante 90 días.',
          ],
          items: [],
        },
        {
          heading: 'Licencias',
          paragraphs: [
            'De cada licencia guardamos su número y de quién es, los números aleatorios de las instalaciones activadas con ella, y cuándo se activó y se comprobó por última vez cada una. No guardamos nada sobre cómo usas las herramientas. Las claves de licencia se guardan solo como hashes. Nuestro servidor de licencias no guarda direcciones IP; las mantiene en memoria unos minutos para limitar la frecuencia con la que una misma dirección puede llamarlo.',
            // English placeholder, to be translated.
            'For a free trial we also keep a hash of the e-mail address, from which the address cannot be read, so that each address gets one trial. It stays when the account is deleted.',
          ],
          items: [],
        },
        {
          heading: 'Correos electrónicos',
          paragraphs: [
            // English placeholder, to be translated.
            'We send e-mails you need: to sign in or set a password, after a purchase, and about your subscription or trial. They go through our mail service.',
          ],
          items: [],
        },
        {
          heading: 'Analíticas y cookies',
          paragraphs: [
            'Este sitio web puede usar Google Analytics 4, que puede cargarse mediante Google Tag Manager, para contar las visitas. Hasta que permitas las analíticas, solo recibe pings sin cookies, sin identificador. A los visitantes de la UE se les pregunta primero; para saber si lo eres, el sitio web consulta a nuestro propio servidor, que responde solo sí o no. La política de cookies enumera cada cookie y cada valor almacenado, y allí puedes cambiar tu elección.',
          ],
          items: [],
        },
        {
          heading: 'Por qué podemos usar tus datos',
          paragraphs: ['Conforme al RGPD, nos basamos en:'],
          items: [
            'la ejecución de nuestro contrato contigo: tu cuenta, tus compras, tus licencias y los correos que requieren;',
            'tu consentimiento: las analíticas, que puedes retirar en cualquier momento;',
            'nuestros intereses legítimos: mantener seguros los servicios y limitar los abusos;',
            'obligaciones legales: conservar los registros de compras durante el tiempo que exija la legislación fiscal.',
          ],
        },
        {
          heading: 'Quién más los trata',
          paragraphs: ['Usamos estos servicios, cada uno solo para su parte:'],
          items: [
            'Supabase: nuestra base de datos y el inicio de sesión;',
            'Google: el inicio de sesión con Google, si lo eliges, y Google Analytics y Google Tag Manager, si los permites;',
            'Stripe (y Link, cuando Stripe vende la suscripción): los pagos;',
            'nuestro proveedor de alojamiento, nuestro servicio de correo y las copias de seguridad cifradas.',
          ],
        },
        {
          heading: 'Cuánto tiempo los conservamos',
          paragraphs: [
            'Tu cuenta y tus licencias, mientras conserves la cuenta; los eventos de pago, 90 días; los registros de compras, durante el tiempo que exija la ley. Lo que guardan la extensión y la aplicación complementaria se queda en tu ordenador hasta que lo borres.',
          ],
          items: [],
        },
        {
          heading: 'Tus derechos',
          paragraphs: [
            // English placeholder, to be translated.
            'You may ask us for a copy of your data, to correct or delete it, to restrict or object to its use, and to receive it in a portable form; you may withdraw a consent at any time. To delete your account and its data, write to {email} from the address of the account: we delete it within 30 days, except the records of purchases the law requires us to keep and the hash a free trial leaves. You can delete what the extension and the companion app store on your computer yourself, in their settings or by removing them. You may also complain to a data protection authority.',
          ],
          items: [],
        },
        {
          heading: 'Seguridad',
          paragraphs: [
            'Todo lo que intercambiamos viaja por HTTPS. Recogemos lo mínimo posible, no vendemos nada y no compartimos datos con ningún anunciante ni intermediario de datos.',
          ],
          items: [],
        },
        {
          heading: 'Menores',
          paragraphs: [
            'DevTab.Dev es una herramienta para desarrolladores de software y no está dirigida a menores de 16 años. No recogemos a sabiendas sus datos; si crees que un menor nos ha dado datos, escribe a {email} y los eliminaremos.',
          ],
          items: [],
        },
        {
          heading: 'Cambios en esta política',
          paragraphs: [
            'Podemos actualizar esta política; la fecha de arriba indica cuándo cambió por última vez. Esta política está redactada en inglés; las traducciones se ofrecen por comodidad y prevalece el texto en inglés.',
          ],
          items: [],
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      description: 'Qué cookies y datos almacenados usa este sitio y cómo elegir.',
      heading: 'Política de cookies',
      updated: 'Última actualización: diciembre de 2026',
      intro:
        'Esta página explica qué cookies y datos almacenados similares usa este sitio, para qué sirven y cómo puedes elegir qué permitir.',
      whatTitle: '¿Qué son las cookies?',
      whatText:
        'Las cookies son pequeños archivos que un sitio web guarda en tu navegador. Este sitio también guarda algunos valores en el almacenamiento local de tu navegador, que para ti funciona igual, así que esta página también los cuenta.',
      categoriesTitle: 'Las categorías',
      categories: {
        essential:
          'Necesarias para que el sitio funcione: iniciar sesión, comprar y recordar las opciones que eliges aquí, como el tema y este consentimiento. No se pueden desactivar y solo se crean cuando usas lo que las necesita.',
        analytics:
          'Nos permiten contar las visitas y ver qué páginas se leen, para poder mejorar el sitio. Usamos Google Analytics 4, que puede cargarse mediante Google Tag Manager. Hasta que las permitas, solo recibe pings sin cookies y sin identificador.',
        marketing:
          'Permitirían a socios mostrarte publicidad relevante. Este sitio no muestra ninguna y ahora no crea ninguna de estas cookies.',
        personalization:
          'Permitirían al sitio recordar más de tus preferencias. Este sitio ahora no crea ninguna de estas cookies.',
      },
      listTitle: 'Qué guardamos',
      tableName: 'Nombre',
      tablePurpose: 'Finalidad',
      tableDuration: 'Duración',
      tableCategory: 'Categoría',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Tu elección en esta página o en el aviso (almacenamiento local)',
          duration: 'Hasta que lo borres',
          category: 'Necesarias',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'El tema que elegiste en la cabecera (almacenamiento local)',
          duration: 'Hasta que lo borres',
          category: 'Necesarias',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Mantiene tu sesión iniciada en tu cuenta',
          duration: 'Hasta que cierres sesión',
          category: 'Necesarias',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose: 'Termina de iniciar sesión o de crear una contraseña nueva desde el correo que enviamos',
          duration: '1 hora',
          category: 'Necesarias',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Muestra tu clave de licencia después de comprar sin cuenta',
          duration: '1 día',
          category: 'Necesarias',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (también mediante Google Tag Manager): distingue las visitas, solo cuando permites las analíticas',
          duration: '2 años',
          category: 'Analíticas',
        },
      },
      manageTitle: 'Tu elección',
      manageText:
        'Cambia lo que permites en cualquier momento aquí. También puedes borrar las cookies y los datos almacenados en la configuración de tu navegador.',
      manageNone: 'Este sitio no usa analíticas ni publicidad: no hay nada que elegir.',
      manageNoScript: 'Elegir requiere JavaScript, que está desactivado en este navegador.',
      contactTitle: 'Preguntas',
      contactText: 'Si tienes una pregunta sobre las cookies de este sitio, escríbenos.',
    },
  },
  legal: {
    label: 'Legal',
    related: 'Lee también',
  },
  consent: {
    label: 'Configuración de cookies',
    title: 'Configuración de cookies',
    text: 'Usamos cookies para ver cómo se usa el sitio y mejorarlo. Elige cuáles permitir.',
    acceptAll: 'Aceptar todas',
    rejectAll: 'Rechazar todas',
    customise: 'Personalizar',
    save: 'Guardar mi elección',
    saved: 'Tu elección se ha guardado.',
    policy: 'Política de cookies',
    settings: 'Configuración de cookies',
    alwaysActive: 'Siempre activas',
    categories: {
      essential: { name: 'Necesarias', description: 'Necesarias para que el sitio funcione. No se pueden desactivar.' },
      analytics: { name: 'Analíticas', description: 'Nos ayudan a ver cómo usan el sitio los visitantes.' },
      marketing: { name: 'Marketing', description: 'Se usarían para publicidad relevante. Ahora ninguna.' },
      personalization: { name: 'Personalización', description: 'Recordarían más de tus preferencias. Ahora ninguna.' },
    },
  },
  // Working translation (landing-copy), awaiting the owner.
  landing: {
    nav: {
      label: 'Principal',
      menu: 'Menú',
      features: 'Funciones',
      how: 'Cómo funciona',
      review: 'Revisión',
      pro: 'Pro',
      getExtension: 'Añadir a Chrome',
    },
    hero: {
      badge: 'Extensión de Chrome',
      badgeNote: 'versión preliminar',
      title1: 'Herramientas para desarrolladores',
      title2: 'en cada pestaña nueva,',
      title3: 'y sin conexión.',
      sub: 'JSON, JWT, Base64, hashes, expresiones regulares, diffs y 38 herramientas más se abren con la pestaña. Compara código en un editor de verdad y revisa los cambios que tus agentes de programación han hecho en tus repositorios locales.',
      ctaPrimary: 'Añadir a Chrome',
      ctaSecondary: 'Ver las herramientas',
      imageAlt: 'La terminal en una pestaña de Chrome, con la herramienta JWT abierta encima',
      stats: [
        { value: '44', label: 'herramientas' },
        { value: '6', label: 'idiomas' },
        { value: '0', label: 'servidores necesarios' },
      ],
    },
    // English placeholder, to be translated.
    soon: 'Soon in the Chrome Web Store',
    tools: {
      label: 'En la extensión',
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
      eyebrow: 'Funciones',
      title1: 'Todo lo que un desarrollador necesita,',
      title2: 'a una pestaña de distancia.',
      body: 'DevTab.Dev sustituye la página de pestaña nueva por un espacio de trabajo para desarrolladores: herramientas sin conexión, un editor para comparar código, tus proyectos locales y un terminal.',
      items: [
        {
          label: 'Sin conexión',
          title: 'Funciona sin red',
          body: 'Cada herramienta se ejecuta en el navegador. Nada de lo que escribes, pegas o abres se envía a ninguna parte.',
        },
        {
          label: 'Revisión',
          title: 'Ve lo que cambiaron tus agentes',
          body: 'Con la app complementaria en macOS o Linux: los cambios en tus repositorios, los commits, las ramas y el historial de cada archivo.',
        },
        {
          label: 'Rápido',
          title: 'Se abre con la pestaña',
          body: 'Pega texto en la pestaña nueva y DevTab.Dev abre la herramienta adecuada. O busca una herramienta y pulsa Intro.',
        },
        {
          label: 'Privado',
          title: 'Sin necesidad de cuenta',
          body: 'Las 44 herramientas son gratuitas y completas, sin cuenta. Pro añade historial, opciones guardadas y más.',
        },
      ],
    },
    how: {
      eyebrow: 'Cómo funciona',
      title1: 'Tres pasos',
      titleEm: 'hacia un flujo de trabajo',
      title2: 'más tranquilo.',
      body: 'Instálala, abre una pestaña nueva y conecta la app complementaria cuando también quieras tus proyectos.',
      steps: [
        {
          title: 'Instala la extensión',
          body: 'Añádela desde la Chrome Web Store. No pide acceso a los sitios que visitas.',
          imageAlt: 'La pestaña nueva tras la instalación: busca una herramienta o pega texto',
        },
        {
          title: 'Abre una pestaña nueva',
          body: 'Las herramientas ya están ahí. Busca una, o pega texto y deja que DevTab.Dev elija la herramienta.',
          imageAlt: 'Las herramientas en una pestaña nueva',
        },
        {
          title: 'Revisa antes de hacer commit',
          body: 'Instala la app complementaria en macOS o Linux y mira los cambios de tus repositorios locales antes de hacer commit.',
          imageAlt: 'Revisión de los cambios de un proyecto antes del commit',
        },
      ],
    },
    review: {
      eyebrow: 'Revisión',
      title1: 'Cada cambio del agente,',
      title2: 'antes de que hagas commit.',
      body: 'Proyectos muestra tus repositorios git locales en el navegador: los archivos, lo que cambió, los commits, las ramas y el historial. La app complementaria los lee en tu equipo; nada sale de él.',
      points: [
        'Diffs en paralelo y en línea en un editor de verdad',
        'Haz commit, pull y cambia de rama desde el navegador',
        'Git log, blame y el historial de cualquier línea',
      ],
      imageAlt: 'Dos versiones de un archivo, una junto a otra',
    },
    companion: {
      eyebrow: 'App complementaria',
      title1: 'Tus proyectos y una terminal,',
      title2: 'desde tu ordenador.',
      body: 'La app complementaria es un programa gratuito que da a la extensión tus repositorios locales y una terminal. Se ejecuta en tu ordenador y no abre ningún puerto de red.',
      preview: 'versión preliminar',
      download: 'Descargar para {system}, {processor}',
      install: 'Cómo instalarla',
      checksums: 'Sumas de comprobación',
      version: 'Versión {version}',
    },
    plans: {
      eyebrow: 'Planes',
      title1: 'Gratis para empezar,',
      title2: 'Pro cuando necesites más.',
      body: 'Todas las herramientas siguen siendo gratuitas y completas. Pro recuerda tu trabajo y te ahorra pasos. Los precios están en la página de planes.',
      freeName: 'Free',
      freeNote: 'Todas las herramientas, sin límite de tiempo',
      freeFeatures: [
        'Las 44 herramientas, cada función completa',
        'Compara código en paralelo',
        'Sin necesidad de cuenta',
      ],
      proName: 'Pro',
      proBadge: 'Prueba gratuita',
      proNote: 'Tu trabajo, recordado',
      proFeatures: [
        'Historial de herramientas y opciones guardadas',
        'Perfiles de editor para cada proyecto',
        'Sesiones de terminal que siguen en marcha',
      ],
      cta: 'Ver los planes',
    },
    cta: {
      eyebrow: 'Empieza ahora',
      title1: 'Haz que la pestaña nueva',
      titleEm: 'trabaje',
      title2: 'para ti.',
      body: 'Añade DevTab.Dev a Chrome y abre una pestaña nueva.',
      // English placeholder, to be translated.
      soonBody: 'DevTab.Dev is on its way to the Chrome Web Store.',
      button: 'Añadir a Chrome',
      note: 'Gratis, sin necesidad de cuenta',
    },
    footer: {
      tagline: 'Herramientas para desarrolladores en cada pestaña nueva.',
      status: 'Todas las herramientas funcionan sin conexión',
      product: 'Producto',
      account: 'Cuenta',
      openSource: 'Código abierto',
      repoExtension: 'Extensión',
      companion: 'Descargar la app complementaria',
      repoCompanion: 'App complementaria',
      repoWebsite: 'Sitio web',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. Todos los derechos reservados.',
    },
  },
  tools: {
    draft: 'Borrador',
    draftNote: 'Esta página es un borrador: su texto espera aprobación y puede cambiar.',
    settingsTable: {
      setting: 'Ajuste',
      does: 'Qué hace',
      values: 'Valores',
      default: 'Predeterminado',
    },
    on: 'Activado',
    off: 'Desactivado',
    machineDefault: 'Como en tu ordenador',
    range: 'de {min} a {max}',
    textUpTo: 'Texto, hasta {max} caracteres',
    listUpTo: 'Una lista de hasta {max}',
    limits: {
      MAX_INPUT: 'Entrada: hasta {value} caracteres.',
      LIVE_INPUT: 'Resultado en cada cambio: hasta {value} caracteres.',
      MAX_DEPTH: 'Anidamiento: hasta {value} niveles.',
      MAX_TOKEN: 'Token: hasta {value} caracteres.',
      LIVE_CHARS: 'Resultado en cada cambio: hasta {value} caracteres.',
      LIVE_INPUT_CHARS: 'Resultado en cada cambio: hasta {value} caracteres.',
      LIVE_BYTES: 'Resultado en cada cambio: hasta {value} bytes.',
      LIVE_ENTRIES: 'Resultado en cada cambio: una lista de hasta {value} entradas.',
      LIVE_TOTAL: 'Se genera en cada cambio: hasta {value} caracteres en total.',
      MAX_INPUT_CHARS: 'Entrada: hasta {value} caracteres.',
      MAX_INPUT_BYTES: 'Entrada: hasta {value} bytes.',
      MAX_TEXT: 'Texto: hasta {value} caracteres.',
      MAX_TEXT_INPUT: 'Entrada de texto: hasta {value} caracteres.',
      MAX_HEX_INPUT: 'Entrada hex: hasta {value} caracteres.',
      MAX_PARSE_INPUT: 'Dirección a analizar: hasta {value} caracteres.',
      MAX_DOCUMENT: 'Documento: hasta {value} caracteres.',
      MAX_SCHEMA: 'Esquema: hasta {value} caracteres.',
      MAX_QUERY: 'Consulta: hasta {value} caracteres.',
      MAX_PATTERN: 'Patrón: hasta {value} caracteres.',
      MAX_NAME: 'Nombre: hasta {value} caracteres.',
      MAX_FIELD: 'Bloque, dirección o rango: hasta {value} caracteres.',
      MAX_LIST_CHARS: 'Lista: hasta {value} caracteres.',
      MAX_HASH_CHARS: 'Hash a verificar: hasta {value} caracteres.',
      MAX_RESULT: 'Resultado de un reemplazo: hasta {value} caracteres.',
      MAX_COPY: 'Copia de todos los valores o todas las rutas: hasta {value} caracteres.',
      MAX_VISIBLE: 'Texto visible: los primeros {value} caracteres.',
      MAX_FILE_BYTES: 'Archivo: hasta {value} bytes.',
      MAX_TEXT_BYTES: 'Archivo de texto: hasta {value} bytes.',
      MAX_IMAGE_BYTES: 'Archivo de imagen: hasta {value} bytes.',
      MAX_SVG_BYTES: 'Archivo SVG: hasta {value} bytes.',
      MAX_OUTPUT: 'Salida: hasta {value} bytes.',
      MAX_KEPT_INPUT: 'Historial: se guarda una entrada de hasta {value} bytes.',
      MAX_PASSWORD_BYTES: 'Contraseña: hasta {value} bytes.',
      MAX_SALT_BYTES: 'Sal: hasta {value} bytes.',
      MAX_SECRET_BYTES: 'Secreto: hasta {value} bytes.',
      MAX_SHOWN_BYTES: 'Bytes mostrados en una fila: hasta {value}; al copiar se toman todos.',
      MAX_NESTING: 'Anidamiento: hasta {value} niveles.',
      MAX_PREVIEW_PIXELS: 'Vista previa: una imagen de hasta {value} píxeles.',
      MAX_SOURCE_PIXELS: 'Imagen de origen: hasta {value} píxeles.',
      MAX_OUTPUT_PIXELS: 'Imagen de resultado: hasta {value} píxeles.',
      MAX_SIDE: 'Imagen a leer: el lado más largo se reduce a {value} píxeles.',
      MAX_PNG_SIDE: 'PNG: hasta {value} píxeles por lado.',
      MAX_FILES: 'Archivos a la vez: hasta {value}.',
      MAX_ZONES: 'Zonas horarias en la lista: hasta {value}.',
      MAX_ROWS: 'Tabla: se muestran hasta {value} filas.',
      MAX_TABLE_ROWS: 'Tabla: se muestran hasta {value} filas.',
      MAX_PARAM_ROWS: 'Parámetros de consulta mostrados: hasta {value}.',
      MAX_COPY_ROWS: 'Copia de una división completa: hasta {value} subredes.',
      MAX_NODES: 'Valores seleccionados en un paso de una consulta: hasta {value}.',
      MAX_REFERENCED: 'Esquemas referenciados: hasta {value}.',
      MAX_VIOLATIONS: 'Infracciones encontradas: hasta {value}.',
      MAX_ENUM: 'Un enum: hasta {value} valores distintos.',
      MAX_KEYS: 'Claves leídas a la vez: hasta {value}.',
      MAX_RSA_BITS: 'Clave RSA: hasta {value} bits.',
      MAX_WORDS: 'Palabras: hasta {value}.',
      MAX_SENTENCES: 'Oraciones: hasta {value}.',
      MAX_PARAGRAPHS: 'Párrafos: hasta {value}.',
      MAX_DIGITS: 'Dígitos en un campo: hasta {value}.',
      MIN_RADIX: 'Base más pequeña: {value}.',
      MAX_RADIX: 'Base más grande: {value}.',
      WORD_LIST_SIZE: 'Lista de palabras: {value} palabras.',
      MAX_MATCHES: 'Coincidencias encontradas: hasta {value}.',
      MAX_ENTRIES: 'Lista: hasta {value} entradas.',
      MAX_COUNT: 'Identificadores a la vez: hasta {value}.',
      MAX_CERTIFICATES: 'Certificados en una entrada: hasta {value}.',
      MAX_BLOCKS: 'Bloques PEM examinados en un texto: hasta {value}.',
      TIMEOUT_MS: 'Tiempo de ejecución: hasta {value} ms.',
      LONG_TIMEOUT_MS: 'Tiempo de ejecución si se deja correr más: hasta {value} ms.',
      SETTLE_MS: 'Un texto grande se procesa {value} ms después del último cambio.',
      'LIMITS.maxLines': 'Texto: hasta {value} líneas.',
      'LIMITS.maxChars': 'Texto: hasta {value} caracteres.',
      'LIMITS.liveLines': 'Resultado en cada cambio: hasta {value} líneas.',
      'LIMITS.liveChars': 'Resultado en cada cambio: hasta {value} caracteres.',
    },
    offline: 'La herramienta funciona sin conexión. Nada de lo que escribes, pegas o abres se envía a ninguna parte.',
    historyKeeps: 'Con Pro, el historial guarda: {records}',
    historyNever: 'Nunca guarda: {never}',
    newTab: 'Pega en el campo de una pestaña nueva: cuando DevTab.Dev reconoce el texto, abre esta herramienta.',
    shortcut: 'Atajo de teclado: {keys}.',
    checked: 'Comprobado con DevTab.Dev {version}.',
    video: 'Vídeo: {title}, {seconds} s, sin sonido.',
    videoPending: 'El vídeo de esta herramienta se está preparando. Los pasos de abajo dicen lo que mostrará.',
    subtitles: 'Subtítulos',
    play: 'Reproducir el vídeo',
    shot: 'Imagen de un paso: {title}.',
    shotPending: 'La imagen de este paso se está preparando.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Ruta de navegación',
      home: 'Inicio',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Formato y validación',
      encoding: 'Codificación',
      converters: 'Conversores',
      security: 'Seguridad y criptografía',
      text: 'Texto',
      web: 'Web',
      'time-numbers': 'Tiempo y números',
      generators: 'Generadores',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Categoría: {category}',
    allTools: 'Todas las herramientas',
    /** /tools/: the tool pages by category. */
    index: {
      crumb: 'Herramientas',
      title: 'Herramientas para desarrolladores',
      description:
        'Herramientas de DevTab.Dev, extensión de Chrome para desarrolladores, por categoría: formato, codificación, conversores, cripto, texto, web, hora y generadores.',
      heading: 'Herramientas',
      lead: 'Cada herramienta que tiene su propia página, por categoría: qué hace, sus ajustes y sus límites, leídos de su código.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    // Working translation of the English, awaiting the owner.
    nav: 'Documentación',
    label: 'Documentación',
    menu: 'Páginas de la documentación',
    previous: 'Anterior',
    next: 'Siguiente',
    support: 'Soporte',
    help: 'Ayuda',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'No hay ninguna página en esta dirección.',
    heading: 'Página no encontrada',
    message: 'No hay ninguna página en esta dirección.',
    home: 'Ir a la página de inicio',
    tools: 'Todas las herramientas',
  },
} satisfies Messages;
