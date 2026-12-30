/**
 * Spanish. Keys are English's (`messages/en.ts`), the strings are Spanish.
 * A working translation of the working English texts (docs/localisation.md, "Texts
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
    codeFont: {
      label: 'Fuente y tamaño del código',
      font: 'Fuente del código',
      size: 'Tamaño del código',
      sizeValue: '{size} px',
      smaller: 'Código más pequeño',
      larger: 'Código más grande',
      reset: 'Restablecer',
    },
    zoom: { open: 'Abrir a tamaño completo', openClip: 'Abrir más grande', close: 'Cerrar', loading: 'Cargando' },
    /** The store button that names the visitor's browser, the bands and the reminder (src/components/GetExtension.astro). */
    get: {
      addTo: 'Añadir a {browser}',
      forChrome: 'Descárgala para Chrome',
      notIn:
        'Aún no está en {browser}. Funciona en Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera y Vivaldi en el ordenador.',
      phone: 'Envíame el enlace',
      phoneNote:
        'DevTab.Dev es para el ordenador: Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera o Vivaldi.',
      copied: 'Enlace copiado',
      edgeNote: 'Desde la Chrome Web Store: Edge te pregunta una vez si permites extensiones de otras tiendas.',
      browserToo: 'DevTab.Dev también funciona en {browser}',
      firefoxLink: '¿Usas Firefox? Así funciona DevTab.Dev en él',
      close: 'Cerrar',
      features: {
        title: '40+ herramientas, abiertas en cada pestaña nueva.',
        body: 'Gratis y completas, sin cuenta, y funcionan sin conexión.',
      },
      review: {
        title: 'Mira lo que ha cambiado tu agente, antes de hacer commit.',
        body: 'Gratis, sin cuenta. La app complementaria para macOS y Linux abre tus proyectos.',
      },
      toolCard: {
        title: 'Esta herramienta en cada pestaña nueva',
        body: 'Sin conexión, con 40+ herramientas más. Gratis.',
      },
      clip: {
        open: '¿Qué es DevTab.Dev? Mira un vídeo corto',
        caption: 'Tu shell, la revisión de lo que cambió tu agente y 40+ herramientas, en cada pestaña nueva.',
        label: 'DevTab.Dev en acción, sin sonido: el terminal, la revisión de cambios, las herramientas',
      },
      toolBand: {
        title: 'Esta herramienta, en cada pestaña nueva.',
        body: 'La misma herramienta y 40+ más, sin conexión, en DevTab.Dev. Gratis, sin cuenta.',
      },
      toast: {
        title: '¿Te gusta lo que ves?',
        body: 'Todas las herramientas en cada pestaña nueva, sin conexión. Gratis, sin cuenta.',
      },
      toolToast: {
        title: '¿Usas esta herramienta a diario?',
        body: 'Tenla en cada pestaña nueva, sin conexión, con 40+ más. Gratis, sin cuenta.',
      },
    },
  },
  pages: {
    home: {
      title: 'Proyectos, Git y un terminal en el navegador',
      description:
        'Terminal, proyectos Git y 40+ herramientas sin conexión en una pestaña. El terminal y los proyectos usan la app complementaria gratuita.',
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
      keyNote:
        'Siempre puedes introducir tu clave de licencia en la extensión.<!-- firefox --> En Firefox es la única forma: allí este sitio web no puede comunicarse con la extensión.<!-- /firefox -->',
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
      connectNote:
        'Conecta la extensión de este navegador a tu cuenta; así no necesitará clave.<!-- firefox --> En Firefox, introduce la clave en la extensión.<!-- /firefox -->',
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
      kindLifetime: 'Vitalicia',
      kindTrial: 'Prueba gratuita',
      kindComplimentary: 'De cortesía',
      statusActive: 'Activa',
      statusEnded: 'Terminada',
      statusRevoked: 'Revocada',
      renews: 'Se renueva el {date}.',
      nextPlan: '{name} empieza el {date}.',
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
    /**
     * After the extension is removed, /uninstalled/: the page Chrome opens
     * then (the extension's `runtime.setUninstallURL`, nothing in the
     * address). A short thanks, where to report a problem, the way back to
     * the store. No form; not indexed. Working text.
     */
    uninstalled: {
      title: 'DevTab.Dev se ha eliminado',
      description:
        'DevTab.Dev se ha eliminado de tu navegador. Informa de lo que no funcionó o vuelve a añadir la extensión desde la tienda.',
      heading: 'DevTab.Dev se ha eliminado',
      thanks: 'Gracias por probarlo.',
      problem: '¿Algo no funcionó? {link}.',
      problemLink: 'Informa de un problema en GitHub',
      back: '¿Has cambiado de opinión? <!-- until-firefox -->{link}<!-- /until-firefox --><!-- firefox -->Vuelve a añadir DevTab.Dev desde la {link}, desde {edge} o desde {firefox}<!-- /firefox -->.',
      backLink:
        '<!-- until-firefox -->Vuelve a añadir DevTab.Dev desde la Chrome Web Store<!-- /until-firefox --><!-- firefox -->Chrome Web Store<!-- /firefox -->',
      backEdge: 'Microsoft Edge Add-ons',
      backFirefox: 'Firefox Add-ons',
      companion: '¿También has instalado la app complementaria? Sigue en tu ordenador: {link}.',
      companionLink: 'cómo eliminarla',
      /**
       * The form after removal (src/components/UninstallFeedback.astro), shown when the deployment has a Turnstile
       * site key: each question and answer by its id in config/uninstall-feedback.json, whose English words the
       * English ones equal (tests/uninstall-feedback.test.ts). Draft texts, awaiting the owner.
       */
      form: {
        heading: 'Cuéntanos por qué lo eliminaste',
        intro:
          'Todas las preguntas son opcionales: responde al menos una o escribe un comentario. Nos ayuda a arreglar lo que no funcionó.',
        several: 'Puedes elegir varias.',
        notChosen: 'Sin elegir',
        questions: {
          reasons: {
            question: '¿Por qué eliminaste DevTab.Dev?',
            answers: {
              not_working: 'No funcionaba',
              companion: 'Configurar la app complementaria era demasiado difícil',
              terminal: 'El terminal no me funcionó',
              projects: 'Los proyectos no me funcionaron',
              missing_feature: 'Falta una función que necesito',
              other_tool: 'Uso otra herramienta',
              not_needed: 'Ya no lo necesito',
              other: 'Otra cosa',
            },
          },
          stage: {
            question: '¿En qué punto dejó de funcionarte?',
            answers: {
              install: 'Al instalar la extensión',
              start_page: 'En la página de nueva pestaña',
              tools: 'En las herramientas',
              companion: 'Al instalar o conectar la app complementaria',
              projects: 'Al abrir mis proyectos',
              terminal: 'En el terminal',
              pro: 'Al comprar o activar Pro',
              none: 'No dejó de funcionar',
            },
          },
          usage: {
            question: '¿Cuánto tiempo lo usaste?',
            answers: {
              under_day: 'Menos de un día',
              days: 'Unos días',
              weeks: 'Unas semanas',
              months: 'Meses',
            },
          },
          comeback: {
            question: '¿Qué te haría volver?',
            answers: {
              easier_setup: 'Una configuración más sencilla',
              fixes: 'Que se arregle lo que no funcionó',
              missing_feature: 'La función que echo en falta',
              lower_price: 'Un precio más bajo para Pro',
              better_docs: 'Una documentación más clara',
              nothing: 'Nada, ya terminé con él',
            },
          },
        },
        comment: '¿Algo más que quieras contarnos?',
        commentNote: 'Hasta {max} caracteres.',
        email: 'Correo electrónico (solo si quieres respuesta)',
        emailNote: 'Solo para responderte: no se añade a ninguna lista de correo.',
        privacy:
          'Tus respuestas, el idioma de la página, la versión de la extensión<!-- until-firefox -->, <!-- /until-firefox --><!-- firefox --> y <!-- /firefox -->tu sistema operativo<!-- firefox --> (no desde Firefox)<!-- /firefox -->, tu navegador y tu dirección IP llegan por correo a las personas que hacen DevTab.Dev, y Cloudflare Turnstile comprueba que no eres un bot. {link}.',
        privacyLink: 'Política de privacidad',
        noScript:
          'Para enviar este formulario hace falta JavaScript, que está desactivado en este navegador: comprueba que no eres un bot. Aun así puedes informar de un problema en GitHub.',
        send: 'Enviar',
        sending: 'Enviando…',
        sent: 'Gracias: tus respuestas se han enviado.',
        errorNoAnswer: 'Responde al menos una pregunta o escribe un comentario.',
        errorWait: 'Espera a que termine la comprobación de que no eres un bot y vuelve a enviar.',
        errorWidget:
          'La comprobación de que no eres un bot no se cargó, así que el formulario no se puede enviar. Aun así puedes informar de un problema en GitHub.',
        errorInvalid: 'Algo no está bien en el formulario: revisa el correo electrónico.',
        errorVerification: 'La comprobación de que no eres un bot no se superó. Inténtalo de nuevo.',
        errorRate: 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.',
        errorUnavailable: 'El envío no está disponible ahora mismo. Inténtalo más tarde.',
        errorMail: 'No se pudieron enviar tus respuestas ahora mismo. Inténtalo dentro de unos minutos.',
        errorNetwork: 'No se pudo contactar con el servidor. Revisa tu conexión y vuelve a intentarlo.',
      },
    },
    terms: {
      title: 'Condiciones de uso',
      description:
        'Condiciones de uso de la extensión DevTab.Dev, su aplicación y este sitio web: planes, prueba gratuita, licencias, cancelación, reembolsos y responsabilidad.',
      heading: 'Condiciones de uso',
      updated: 'Última actualización: 30 de diciembre de 2026',
      intro:
        'Te damos la bienvenida a DevTab.Dev, ofrecido por {operator}. Al instalar o usar la extensión DevTab.Dev <!-- until-firefox -->para Chrome<!-- /until-firefox --><!-- firefox -->para Chrome, Edge o Firefox<!-- /firefox -->, su aplicación complementaria o este sitio web, aceptas estas condiciones. Si no estás de acuerdo, por favor no los uses.',
      sections: [
        {
          heading: 'Qué es DevTab.Dev',
          paragraphs: [
            'DevTab.Dev es <!-- until-firefox -->una extensión de Chrome<!-- /until-firefox --><!-- firefox -->una extensión para Chrome, Edge y Firefox<!-- /firefox --> con:',
          ],
          items: [
            'herramientas para desarrolladores en la página de nueva pestaña, que funcionan sin conexión, en tu navegador;',

            'una app complementaria opcional en tu ordenador que da a la extensión tus repositorios locales (archivos, cambios, commits) y una terminal;',

            'Pro, un plan de pago que añade memoria a las herramientas (su historial, las opciones guardadas) y más; la página de planes lo detalla todo.',
          ],
        },
        {
          heading: 'Planes y precios',
          paragraphs: [
            'Todas las herramientas son gratuitas y funcionan por completo, sin cuenta. Pro es una suscripción que se paga cada mes o cada año, o Vitalicio: se paga una sola vez, sin renovación ni fecha de fin. Donde se ofrecen planes para equipos, se pagan por miembro.',

            'Los precios de la página de planes no incluyen IVA. En el pago se añade el IVA que te corresponda y se muestra el total antes de pagar.',
            'Puedes cambiar de plan en tu cuenta. Un cambio de mensual a anual, o a Vitalicio, se aplica de inmediato: pagas el precio nuevo menos la parte sin usar del periodo que ya pagaste, y Vitalicio pone fin a la suscripción. Un cambio de anual a mensual se aplica cuando termina el año pagado, sin reembolso.',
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
            'La extensión no necesita cuenta. La prueba gratuita y la gestión de Pro necesitan una en este sitio web. Donde se ofrece, puedes comprar sin iniciar sesión: la licencia va a la cuenta de la dirección de correo con la que pagas y, si no existe, abrimos una y te enviamos por correo un enlace.',
            'Mantén en secreto tus datos de inicio de sesión: eres responsable de lo que se haga con tu cuenta. Podemos suspender o cerrar una cuenta que incumpla estas condiciones.',
          ],
          items: [],
        },
        {
          heading: 'Claves de licencia',
          paragraphs: [
            'Una compra te da una clave de licencia que activa Pro en la extensión. Una licencia funciona en un número limitado de navegadores a la vez; desactivar Pro en uno de ellos desde la extensión libera su lugar.',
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
            'Pro se vende a través de Link, un servicio de Stripe, como muestra el pago antes de que pagues. A la venta, los recibos y la asistencia con los pagos se aplican las condiciones de Link, y en tu extracto bancario puede aparecer Link. Nunca vemos ni guardamos los datos de tu tarjeta.',
          ],
          items: [],
        },
        {
          heading: 'Renovación y cancelación',
          paragraphs: [
            'Una suscripción se renueva al final de cada periodo hasta que la canceles. Puedes cancelarla en cualquier momento desde tu cuenta; Pro sigue activo hasta el final del periodo que pagaste. Vitalicio no se renueva: no hay nada que cancelar.',
            'Cuando Pro termina, no se borra nada de lo que guardaste en la extensión.',
          ],
          items: [],
        },
        {
          heading: 'Reembolsos',
          paragraphs: [
            'Si eres consumidor en la UE, la ley puede darte 14 días para desistir de una compra; estas condiciones no te quitan ese derecho y no se te pide que renuncies a él al pagar. Fuera de eso, un periodo ya iniciado no se reembolsa.',

            'Si Pro no funciona como se describe, escríbenos a {email} y lo arreglaremos o te reembolsaremos. También puedes preguntar a Link, que lo vendió, por un pago; en algunos casos Link reembolsa por sí mismo.',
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
      updated: 'Última actualización: 30 de diciembre de 2026',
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

            'Planes Pro. En la versión gratuita, la extensión descarga la lista de planes Pro de nuestro servidor solo cuando pulsas Ver los planes o Reintentar; con Pro además actualiza la lista al abrir Ajustes si tiene más de un día. La petición nombra como máximo el idioma en que se muestra la extensión, y nada más sobre ti ni sobre lo que haces en las herramientas; tu navegador añade solo lo que añade a cualquier petición (tu dirección IP y el nombre y la versión del navegador).',

            'Licencia de Pro. Al activar Pro, la extensión envía a nuestro servidor de licencias la clave de licencia que escribiste y un número aleatorio que crea para esta instalación, para confirmar la compra.<!-- firefox --> Firefox te pregunta antes de que la extensión pueda enviarlos.<!-- /firefox --> Después, más o menos una vez por semana mientras usas la extensión, envía solo el número de licencia, el número de esa instalación y un secreto aleatorio emitido para ella; la respuesta dice si Pro sigue activo o, cuando una licencia ha terminado, indica la que la sustituyó en tu cuenta. También descarga las claves públicas con las que comprueba esas respuestas. Nunca envía nada de lo que escribes, pegas o abres en las herramientas, ni tus ajustes ni tu historial. Al desactivar Pro en Ajustes se elimina la licencia de este navegador y se libera la instalación en el servidor.',
            'Conexión desde este sitio web. Solo las páginas de este sitio web pueden hablar con la extensión<!-- firefox -->, y en Firefox ni siquiera ellas: allí introduces tú la clave de licencia en la extensión. En los demás navegadores, cuando<!-- /firefox --><!-- until-firefox -->. Cuando<!-- /until-firefox --> has iniciado sesión y conectas Pro desde aquí, la página le pide a la extensión su número de instalación y si Pro está activo, y le entrega la activación que creó para tu cuenta; tras una compra sin cuenta, le entrega la clave de licencia que acaba de mostrarte.',
            'Borradores. Los archivos de borrador se guardan en el almacenamiento de la extensión en tu dispositivo. Con la app complementaria conectada, también se guardan como archivos en su carpeta de tu ordenador, salvo que lo desactives en Ajustes. Si activas para ellos la sincronización de Chrome, Chrome los copia a tus otros ordenadores a través de tu cuenta de Google; esa copia es entre tú y Google, y nosotros no la recibimos. En Microsoft Edge es la sincronización propia de Edge la que los copia, a través de tu cuenta de Microsoft; esa copia es entre tú y Microsoft.<!-- firefox --> En Firefox es la sincronización de Firefox la que los copia, a través de tu cuenta de Mozilla; esa copia es entre tú y Mozilla.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'Para qué sirven los permisos de la extensión',
          paragraphs: [
            'Cada permiso se usa solo para la función que se nombra aquí. Los opcionales se piden únicamente cuando activas esa función y se pueden retirar de nuevo; lo que leen nunca se envía a nosotros ni a nadie más.',
          ],
          items: [
            'storage: guarda tus ajustes y tu trabajo en la extensión, en tu dispositivo; con la sincronización del propio navegador (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->), solo los borradores, y solo si la activas;',
            'search: envía una búsqueda que escribes en la nueva pestaña al buscador que elegiste en <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->tu navegador<!-- /firefox -->;',
            'topSites y favicon (opcionales): los mosaicos de Más visitados y los iconos de los sitios<!-- firefox -->; Firefox no tiene el permiso favicon, y allí los mosaicos muestran letras<!-- /firefox -->;',
            'history (opcional): los mosaicos de Abiertos recientemente; la extensión nunca modifica tu historial;',
            'sessions y tabs (opcionales): los mosaicos de Cerrados recientemente, solo de este dispositivo;',
            'tabs (opcional) también muestra los títulos y las direcciones de tus pestañas abiertas cuando creas un proyecto a partir de ellas y pulsas el botón que las muestra; solo se guardan las que eliges, en tu dispositivo;',
            'tabGroups (opcional): mantiene las pestañas de cada proyecto en un grupo de pestañas con su nombre y su color, y crea un proyecto a partir de un grupo; para ello la extensión lee los nombres y los colores de los grupos;',
            'activeTab (opcional): guarda en un proyecto la pestaña en la que estás; la extensión lee la dirección y el título solo de la pestaña en la que pulsaste su botón de la barra de herramientas, y los guarda solo si eliges o creas un proyecto;',

            'nativeMessaging (opcional): hablar con la app complementaria de tu ordenador, para tus proyectos y la terminal; se pide cuando la conectas;',
            '<!-- firefox -->acceso a devtab.dev (opcional, en Firefox): enviar tu licencia a nuestro servidor de licencias cuando activas Pro;<!-- /firefox -->',
            'sustituir la página de nueva pestaña: la extensión muestra su página de inicio en cada pestaña nueva.',
          ],
        },
        {
          heading:
            'Chrome Web Store: Limited Use (uso limitado)<!-- firefox -->. Firefox Add-ons: recopilación de datos<!-- /firefox -->',
          paragraphs: [
            'El uso de la información recibida a través de los permisos de la extensión cumple la Chrome Web Store User Data Policy, incluidos sus requisitos de Limited Use. Usamos esa información solo para ofrecer las funciones descritas arriba; no la vendemos, no la transferimos a terceros salvo lo necesario para esas funciones, por seguridad o por exigencia legal, no la usamos para publicidad ni para determinar la solvencia o para préstamos. Ninguna persona la lee.',
            '<!-- firefox -->La versión para Firefox declara a Mozilla que no requiere ningún dato sobre ti. El único tipo que puede enviar es el que Mozilla llama información de autenticación: tu licencia Pro, y solo si activas Pro y lo permites cuando Firefox te pregunta.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'La aplicación complementaria',
          paragraphs: [
            'La app complementaria se ejecuta en tu ordenador y solo habla con la extensión, mediante la mensajería nativa <!-- until-firefox -->de Chrome<!-- /until-firefox --><!-- firefox -->del navegador<!-- /firefox -->. No nos envía nada sobre ti ni sobre tus proyectos: cuando haces push o fetch, tu propio git habla con tu remoto, como siempre hace git.',
            'Una vez al día, la app complementaria pregunta a releases.giglabo.com, o a GitHub si aquel no responde, si existe una versión más reciente de la app y, si la hay, la descarga. La petición no lleva información sobre ti, tus proyectos ni tu ordenador: ni versión, ni sistema, ni número de instalación, ni cookies, ni tokens; esos servicios ven la dirección IP de tu ordenador y el momento de la petición. Puedes desactivarlo con devtab update mode off. Las versiones anteriores a la 0.2.0 no preguntan.',
            'Abre solo los repositorios que añades y los archivos que abres tú mismo con ella, y cambia archivos solo donde permites escribir. El historial local de tus archivos y las copias que hace antes de un cambio se quedan en su carpeta de tu ordenador.',
            'La terminal está desactivada hasta que la permites. Entonces la extensión puede abrir shells en tu ordenador: transmite lo que escribes en la terminal y muestra lo que imprimen los programas. La app complementaria guarda en memoria la salida reciente de cada sesión para que una pestaña cerrada pueda mostrarla de nuevo. Nada de eso se nos envía.',
          ],
          items: [],
        },
        {
          heading: 'Tu cuenta en este sitio web',
          paragraphs: [
            'Solo necesitas una cuenta para Pro: para la prueba gratuita y para gestionar una compra. Si compras sin iniciar sesión, abrimos una para la dirección de correo con la que pagas. De ella guardamos:',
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
            'Pro se vende a través de Link, un servicio de Stripe, que cobra los pagos. Los datos de tu tarjeta, tu dirección de facturación y tu país se quedan en Stripe, nunca con nosotros. Enviamos a Stripe solo un número aleatorio para el pago, el precio que elegiste, el idioma del pago, las direcciones a las que devolverte a nuestro sitio web y, si has iniciado sesión, la dirección de correo de tu cuenta. Cualquier otra cosa la escribes tú mismo en Stripe.',
            'De Stripe guardamos el número de cliente que vincula tu cuenta con tus pagos, para que puedas administrar la suscripción, y los eventos de pago, que incluyen tu dirección de correo electrónico, durante 90 días.',
          ],
          items: [],
        },
        {
          heading: 'Licencias',
          paragraphs: [
            'De cada licencia guardamos su número y de quién es, los números aleatorios de las instalaciones activadas con ella, y cuándo se activó y se comprobó por última vez cada una. No guardamos nada sobre cómo usas las herramientas. Las claves de licencia se guardan solo como hashes. Nuestro servidor de licencias no guarda direcciones IP; las mantiene en memoria unos minutos para limitar la frecuencia con la que una misma dirección puede llamarlo.',
            'Para una prueba gratuita guardamos además un hash de la dirección de correo, del que no se puede leer la dirección, para que cada dirección tenga una sola prueba. Se conserva cuando se elimina la cuenta.',
          ],
          items: [],
        },
        {
          heading: 'Correos electrónicos',
          paragraphs: [
            'Enviamos los correos que necesitas: para iniciar sesión o establecer una contraseña, después de una compra y sobre tu suscripción o prueba. Pasan por nuestro servicio de correo.',
          ],
          items: [],
        },
        {
          heading: 'Opinión tras eliminar la extensión',
          paragraphs: [
            'Cuando eliminas la extensión, <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->el navegador<!-- /firefox --> abre una página de este sitio web. Su dirección lleva el número de versión de la extensión y tu sistema operativo (macOS, Windows, Linux o ChromeOS), y nada más sobre ti o tu instalación.<!-- firefox --> Desde Firefox no lleva ninguno de los dos, así que el formulario de esa página no los envía.<!-- /firefox -->',
            'En esa página puedes responder a unas preguntas sobre por qué la eliminaste; todas son opcionales. Si envías el formulario, tus respuestas, tu comentario, la dirección de correo que puedes dejar, el idioma de la página, la versión de la extensión, tu sistema operativo, el nombre y la versión de tu navegador, tu dirección IP y la hora llegan por correo, a través de nuestro servicio de correo, a las personas que hacen DevTab.Dev. Solo los usamos para saber qué no funcionó y, si dejaste una dirección, para responderte; la dirección no se añade a ninguna lista de correo.',
            'Antes de enviar el formulario, Cloudflare Turnstile comprueba que no eres un bot. Funciona en un marco de Cloudflare en esa página, y nuestro servidor confirma su respuesta con Cloudflare, al que pasa tu dirección IP.',
            'No guardamos las respuestas en nuestra base de datos: solo existen como los correos que recibe el equipo. El registro de nuestro servidor guarda solo un número de la solicitud y cuántos correos se enviaron. Aún no hay un plazo fijado para conservar esos correos; para que borremos el tuyo, escribe a {email}.',
          ],
          items: [],
        },
        {
          heading: 'Analíticas y cookies',
          paragraphs: [
            'Este sitio web puede usar Google Analytics 4, que puede cargarse mediante Google Tag Manager, para contar las visitas. Hasta que permitas las analíticas, solo recibe pings sin cookies, sin identificador. A los visitantes de la UE se les pregunta primero; para saber si lo eres, el sitio web consulta a nuestro propio servidor, que responde solo sí o no. La política de cookies enumera cada cookie y cada valor almacenado, y allí puedes cambiar tu elección.',
            'Nuestro propio recuento de visitas. Sin cookies, este sitio web también cuenta en su propio servidor cómo se usan sus páginas: qué versión de la página de inicio se mostró, hasta dónde se leyó una página, cuáles de sus partes se alcanzaron, si se inició el vídeo y qué botón hacia <!-- until-firefox -->Chrome Web Store<!-- /until-firefox --><!-- firefox -->una tienda de extensiones<!-- /firefox --> se pulsó. Cada uno de estos eventos nombra solo eso, la página y su idioma, el sitio web desde el que llegó el enlace (su nombre, no la dirección), la campaña indicada en el enlace, el país y si el dispositivo es un teléfono, una tableta o un ordenador. Solo la visita a la página que se abre después de eliminar la extensión nombra también tu sistema operativo, tomado de la dirección de esa página<!-- firefox -->, salvo cuando llegas desde Firefox<!-- /firefox -->. Un evento no lleva dirección IP, cookie ni identificador, y no puede vincularse contigo ni con tus otras visitas. Estos eventos se conservan en los registros de nuestro servidor durante 30 días. Para mostrarte la misma versión de la página de inicio en cada visita, tu navegador guarda cuál fue (devtab-hero, en el almacenamiento local); la campaña del enlace por el que llegaste se guarda hasta que cierres la pestaña (devtab-visit, en el almacenamiento de sesión).',
            'Borradores en este sitio web. La página de borradores guarda los archivos de borrador que escribes allí en el almacenamiento de tu navegador para este sitio web, en tu dispositivo; nunca se envían a nosotros ni a nadie más. Esa página no carga analítica ni scripts de otro sitio web. Elimínalos en esa página o borrando los datos de este sitio web en tu navegador.',
          ],
          items: [],
        },
        {
          heading: 'Por qué podemos usar tus datos',
          paragraphs: ['Conforme al RGPD, nos basamos en:'],
          items: [
            'la ejecución de nuestro contrato contigo: tu cuenta, tus compras, tus licencias y los correos que requieren;',
            'tu consentimiento: las analíticas, que puedes retirar en cualquier momento;',
            'nuestros intereses legítimos: mantener seguros los servicios, limitar los abusos y contar, sin identificadores, cómo se usa este sitio web;',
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
            'Cloudflare: la comprobación de que no eres un bot (Turnstile) en el formulario tras eliminar la extensión;',
            'nuestro proveedor de alojamiento, nuestro servicio de correo y las copias de seguridad cifradas.',
          ],
        },
        {
          heading: 'Cuánto tiempo los conservamos',
          paragraphs: [
            'Tu cuenta y tus licencias, mientras conserves la cuenta; los eventos de pago, 90 días; los registros de compras, durante el tiempo que exija la ley; los correos de opinión tras eliminar la extensión, sin plazo fijado por ahora. Lo que guardan la extensión y la aplicación complementaria se queda en tu ordenador hasta que lo borres.',
          ],
          items: [],
        },
        {
          heading: 'Tus derechos',
          paragraphs: [
            'Puedes pedirnos una copia de tus datos, corregirlos o eliminarlos, restringir u oponerte a su uso y recibirlos en un formato portátil; puedes retirar un consentimiento en cualquier momento. Para eliminar tu cuenta y sus datos, escribe a {email} desde la dirección de la cuenta: la eliminamos en un plazo de 30 días, salvo los registros de compras que la ley nos obliga a conservar y el hash que deja una prueba gratuita. Lo que la extensión y la app complementaria guardan en tu ordenador puedes eliminarlo tú mismo, en sus ajustes o quitándolas. También puedes presentar una reclamación ante una autoridad de protección de datos.',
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
        codeFont: {
          name: 'devtab-code-font',
          purpose: 'La fuente y el tamaño del código que elegiste en la cabecera (almacenamiento local)',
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
        hero: {
          name: 'devtab-hero, devtab-visit',
          purpose:
            'Qué versión de la página de inicio se te muestra, para que siga siendo la misma (almacenamiento local), y la campaña del enlace por el que llegaste (almacenamiento de sesión); sin identificador, nunca una cookie',
          duration: 'Hasta que lo borres; devtab-visit hasta que cierres la pestaña',
          category: 'Analíticas',
        },
        scratches: {
          name: 'devtab-scratches',
          purpose: 'Los borradores que guardas en la página de borradores (IndexedDB); nunca se envían a ningún sitio',
          duration: 'Hasta que los elimines',
          category: 'Necesarias',
        },
        turnstile: {
          name: 'Cloudflare Turnstile',
          purpose:
            'Comprueba que no eres un bot antes de enviar el formulario tras eliminar la extensión; funciona en un marco de challenges.cloudflare.com y este sitio no pone ninguna cookie para él. Lo que Cloudflare guarda en ese marco se rige por la política de privacidad de Cloudflare',
          duration: 'La fija Cloudflare',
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
    /**
     * The scratches page, /scratches/ (src/pages/[...locale]/scratches/index.astro; docs/pages.md, "Scratches"): the
     * extension's scratches in the page, kept in this browser only. `size`: {size} megabytes, one decimal; `facts`:
     * {count} scratches, {chars} characters, {languages} the editor's languages (their own names). The scratches' own
     * words are the extension's, in the page's language.
     */
    scratches: {
      title: 'Bloc de notas para código en el navegador',
      description:
        'Borradores rápidos para código y notas en tu navegador: resaltado de sintaxis, guardado al escribir, descarga como archivo. No se envía nada, sin cuenta.',
      nav: 'Borradores',
      heading: 'Borradores',
      lead: 'Archivos de borrador para código y notas, aquí mismo en esta página: los mismos borradores que en la extensión DevTab.Dev, con su editor. Crea uno en un lenguaje, escribe y se guarda sobre la marcha.',
      privacyTitle: 'Se quedan en este navegador.',
      privacy:
        'Tus borradores se guardan en el almacenamiento de este navegador para este sitio, en tu dispositivo. Nunca se envían a nosotros ni a nadie más, y esta página no carga analítica ni scripts de otro sitio. Si borras los datos de este sitio en tu navegador, se eliminan: descarga un borrador para conservar una copia.',
      boxHeading: 'Tus borradores',
      open: 'Abrir borradores',
      size: 'Al abrir un borrador se descarga el editor una sola vez: {size} MB. Tu navegador lo conserva para tu próxima visita.',
      loading: 'Cargando los borradores…',
      failed: 'No se cargaron los borradores. La extensión tiene los mismos borradores.',
      unsupported:
        'Este navegador no puede ejecutar el editor: necesita WebAssembly y WebGL 2. La extensión tiene los mismos borradores.',
      noScript: 'Los borradores necesitan JavaScript, que está desactivado en este navegador.',
      howTitle: 'Cómo funciona',
      how: [
        'Nuevo borrador pide un lenguaje; el borrador se abre al instante, con el nombre del lenguaje.',
        'Se guarda solo un momento después de que dejes de escribir, al salir de él y con ⌘S o Ctrl+S.',
        'Desde su barra puedes cambiarle el nombre, cambiar su lenguaje, descargarlo como archivo o eliminarlo.',
        'Abre esta página en una segunda pestaña y seguirá los cambios que hagas en la primera.',
      ],
      factsTitle: 'Qué cabe en un borrador',
      facts:
        'Hasta {count} borradores, de hasta {chars} caracteres cada uno. Resaltado de sintaxis para {languages}; todo lo demás es texto sin formato.',
      extensionTitle: 'En la extensión',
      extension:
        'La extensión tiene los mismos borradores en cada pestaña nueva, sin conexión. Con su app complementaria también se guardan como archivos en tu ordenador, y la sincronización del propio navegador (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->) puede llevarlos a tus otros ordenadores. Los borradores de esta página y los de la extensión se guardan por separado por ahora.',
      licences: 'Licencias de terceros del código del editor',
    },
    firefox: {
      title: 'Nueva pestaña para Firefox con terminal y git',
      description:
        'DevTab.Dev para Firefox: terminal, tus proyectos git y 40+ herramientas sin conexión en cada pestaña nueva. Cómo configurarlo y en qué cambia de Chrome.',
      nav: 'DevTab.Dev para Firefox',
      heading: 'Una nueva pestaña para Firefox con terminal, git y 40+ herramientas',
      lead: 'DevTab.Dev convierte la pestaña nueva de Firefox en un espacio de trabajo para desarrolladores: tu propio shell, los cambios de tus proyectos git y herramientas que funcionan sin conexión. Tiene las mismas funciones que en Chrome, salvo las pocas diferencias de abajo.',
      button: 'Añadir a Firefox',
      needs: 'Gratis. Firefox 153 o posterior en macOS, Linux o Windows.',
      setUpTitle: 'Cómo configurarlo',
      setUp: [
        {
          title: 'Añade la extensión',
          body: 'Añádela desde Firefox Add-ons y abre una pestaña nueva. Firefox pregunta una vez si quieres conservar la página de nueva pestaña: consérvala. Las herramientas funcionan enseguida.',
        },
        {
          title: 'Instala la app complementaria para la terminal y los proyectos',
          body: 'Es un programa gratuito para macOS y Linux, y una versión preliminar para Windows. Abre Firefox una vez antes de instalarla. Para Firefox debe ser la versión 0.3.0 o posterior: si tienes una anterior, actualízala y ejecuta devtab init.',
          link: 'Instalar la app complementaria',
        },
        {
          title: 'Conéctala',
          body: 'Abre Proyectos y pulsa Conectar la app complementaria. Firefox pregunta una vez si DevTab.Dev puede comunicarse con ella. Si también usas DevTab.Dev en otro navegador, elige si Firefox tiene sus propios proyectos o los mismos.',
          link: 'Primeros pasos',
        },
      ],
      haveTitle: 'Qué tienes en Firefox',
      have: {
        terminal: {
          title: 'Una terminal',
          body: 'Tu propio shell en una pestaña de Firefox: ejecuta git, npm o ssh, y haz clic en una ruta de la salida para abrir el archivo.',
          link: 'Cómo funciona la terminal',
        },
        projects: {
          title: 'Tus proyectos git',
          body: 'Abre un repositorio de tu ordenador: lee el diff, haz commit de las partes que quieras y revisa las ramas, el log y blame.',
          link: 'Cómo funcionan los proyectos',
        },
        compare: {
          title: 'Dos textos lado a lado',
          body: 'Compara dos archivos o dos textos en un editor de verdad, con resaltado de sintaxis, y edita cualquiera de los dos lados.',
          link: 'Probar la comparación aquí',
        },
        tools: {
          title: '40+ herramientas, sin conexión',
          body: 'Se ejecutan dentro de Firefox, así que lo que pegas se queda en tu ordenador. Entre ellas:',
          link: 'Todas las herramientas',
        },
      },
      differsTitle: 'Qué cambia respecto a Chrome',
      differs: [
        'Pro se activa con tu clave de licencia. Este sitio web no puede comunicarse con una extensión en Firefox, así que allí no se ofrece conectar con tu cuenta. Firefox te pregunta antes de que la clave vaya a nuestro servidor.',
        'Los borradores pueden llegar a tus otros ordenadores con la sincronización de Firefox, si la activas: hace falta una cuenta de Mozilla que sincronice los complementos.',
        'DevTab.Dev no funciona en ventanas privadas.',
        'Cuando pegas desde un menú o un botón, Firefox muestra primero su propio botón Pegar. El atajo de pegar funciona sin él.',
        'Un archivo que abriste desde el disco en Comparar código se guarda como descarga. Los archivos de tus proyectos se guardan en su sitio, mediante la app complementaria.',
        'Los mosaicos de la página de inicio muestran letras en lugar de los iconos de los sitios, y la herramienta de color no tiene cuentagotas: Firefox no ofrece ninguna de las dos cosas a las extensiones.',
      ],
      reachTitle: 'Qué Firefox llega a la app complementaria',
      reach:
        'Las herramientas, la comparación y los borradores funcionan en cualquier Firefox. La terminal y los proyectos dependen de dónde venga tu Firefox:',
      reachFrom: 'Tu Firefox',
      reachWorks: 'Terminal y proyectos',
      reachRows: [
        {
          from: 'El instalador de Mozilla, en macOS y Windows',
          works: 'Sí',
        },
        {
          from: 'Un paquete deb o rpm, en Linux',
          works: 'Sí',
        },
        {
          from: 'El Snap que viene con Ubuntu',
          works: 'Sí. Ubuntu pregunta una vez si Firefox puede iniciarla: elige Permitir',
        },
        {
          from: 'Flatpak',
          works: 'No',
        },
        {
          from: 'Microsoft Store',
          works: 'No. Usa el instalador de Mozilla',
        },
      ],
      reachLink: 'Si Firefox no encuentra la app complementaria',
      privacyTitle: 'Qué sale de Firefox',
      privacy:
        'Nada de lo que escribes, pegas o abres en las herramientas, y la extensión no tiene analíticas. Solo contacta con devtab.dev: para la lista de planes Pro, y con tu licencia si activas Pro. Con la app complementaria habla dentro de tu ordenador, no por la red.',
      privacyLink: 'Qué se queda en tu ordenador, al detalle',
      questionsTitle: 'Preguntas',
      questions: [
        {
          q: '¿Cómo recupero la página de nueva pestaña propia de Firefox?',
          a: 'Abre about:addons y desactiva DevTab.Dev, o elimínalo. Firefox vuelve a mostrar su propia página.',
        },
        {
          q: '¿Puedo usarlo en Chrome y Firefox a la vez?',
          a: 'Sí. Cada navegador tiene sus propios proyectos, borradores y ajustes, y una sola app complementaria sirve a los dos.',
        },
        {
          q: '¿Necesito una segunda licencia Pro para Firefox?',
          a: 'No. Una licencia funciona en tres navegadores a la vez, y Firefox cuenta como uno de ellos. Introduce la misma clave en la página Pro de la extensión.',
        },
        {
          q: '¿Funciona en Firefox para Android?',
          a: 'No. DevTab.Dev es para Firefox en un ordenador.',
        },
      ],
      endTitle: 'Abre una pestaña nueva y pruébalo',
      endBody: 'Gratis, sin necesidad de cuenta.',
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
      badgeFirefox: 'Para Chrome, Edge y Firefox',
      badgeNote: 'versión preliminar',
      title1: 'Herramientas para desarrolladores',
      title2: 'en cada pestaña nueva,',
      title3: 'y sin conexión.',
      sub: 'JSON, JWT, Base64, hashes, expresiones regulares, diffs y decenas de herramientas más se abren con la pestaña. Compara código en un editor de verdad y revisa los cambios que tus agentes de programación han hecho en tus repositorios locales.',
      ctaPrimary: 'Añadir a Chrome',
      ctaSecondary: 'Ver las herramientas',
      imageAlt: 'La terminal en una pestaña de Chrome, con la herramienta JWT abierta encima',
      stats: [
        { value: '40+', label: 'herramientas' },
        { value: '6', label: 'idiomas' },
        { value: '0', label: 'servidores necesarios' },
      ],
    },
    /**
     * The hero's variants on the home pages that run its experiment (src/lib/heroExperiment.ts; English only, the
     * other languages show `hero`): two lines of the title, the second in the accent, and the line under it. Drafts
     * awaiting the owner.
     */
    heroVariants: {
      'projects-git-terminal': {
        title1: 'Tus proyectos locales,',
        title2: 'git y un terminal:',
        title3: 'en tu navegador.',
        sub: 'Cuando tu agente de código termina, revisa lo que cambió, corrige una línea, ejecuta las pruebas y haz commit, sobre los archivos de tu disco, sin abrir ningún IDE. Además, 40+ herramientas de desarrollo sin conexión.',
      },
      projects: {
        title1: 'Tus proyectos locales,',
        title2: 'directo en tu navegador.',
        sub: 'Revisa lo que cambió tu agente de código, corrige una línea, haz commit y ejecuta las pruebas en un terminal real, sin abrir ningún IDE. Además, 40+ herramientas de desarrollo sin conexión.',
      },
      inside: {
        title1: 'Código, git y un terminal:',
        title2: 'en tu navegador.',
        sub: 'Para los proyectos de tu disco: diff, commit, ramas, Git log y un terminal real. Se abre con cada pestaña nueva.',
      },
      actions: {
        title1: 'Revisa. Haz commit. Ejecuta.',
        title2: 'En tu navegador.',
        sub: 'Código, git y un terminal para tus repos locales, sin abrir ningún IDE.',
      },
      agent: {
        title1: 'Tu agente escribió el código.',
        title2: 'Compruébalo en tu navegador.',
        sub: 'Diff, commit y un terminal real para los proyectos de tu disco.',
      },
    },
    soon: 'Próximamente en la Chrome Web Store',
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
      /** The link under the strip to the list of all tools, /tools/ (never an exact count). */
      all: 'Ver las 40+ herramientas',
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
          body: 'Con la app complementaria en macOS, Linux o Windows (versión preliminar): los cambios en tus repositorios, los commits, las ramas y el historial de cada archivo.',
        },
        {
          label: 'Rápido',
          title: 'Se abre con la pestaña',
          body: 'Pega texto en la pestaña nueva y DevTab.Dev abre la herramienta adecuada. O busca una herramienta y pulsa Intro.',
        },
        {
          label: 'Privado',
          title: 'Sin necesidad de cuenta',
          body: 'Las 40+ herramientas son gratuitas y completas, sin cuenta. Pro añade historial, opciones guardadas y más.',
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
          body: 'Añádela desde la Chrome Web Store<!-- firefox -->, Microsoft Edge Add-ons o Firefox Add-ons<!-- /firefox -->. No pide acceso a los sitios que visitas.',
          imageAlt: 'La pestaña nueva tras la instalación: busca una herramienta o pega texto',
        },
        {
          title: 'Abre una pestaña nueva',
          body: 'Las herramientas ya están ahí. Busca una, o pega texto y deja que DevTab.Dev elija la herramienta.',
          imageAlt: 'Las herramientas en una pestaña nueva',
        },
        {
          title: 'Revisa antes de hacer commit',
          body: 'Instala la app complementaria en macOS, Linux o Windows (versión preliminar) y mira los cambios de tus repositorios locales antes de hacer commit.',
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
    compare: {
      eyebrow: 'Text Diff',
      title1: 'Compara código',
      title2: 'en tu navegador.',
      body: 'El editor de la extensión, en su propia página: pega dos versiones, mira cada cambio lado a lado y ábrelo en toda la ventana. Sin instalar nada; lo que pegas se queda en tu navegador.',
      button: 'Abrir Text Diff',
      note: 'Gratis · sin instalar · sin cuenta',
    },
    companion: {
      eyebrow: 'App complementaria',
      title1: 'Tus proyectos y una terminal,',
      title2: 'desde tu ordenador.',
      body: 'La app complementaria es un programa gratuito que da a la extensión tus repositorios locales y una terminal. Se ejecuta en tu ordenador y no abre ningún puerto de red.',
      command: 'En macOS y Linux, un solo comando la instala y la configura:',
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
        'Las 40+ herramientas, cada función completa',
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
      body: 'Añade DevTab.Dev a Chrome<!-- firefox -->, Edge o Firefox<!-- /firefox --> y abre una pestaña nueva.',
      soonBody: 'DevTab.Dev está de camino a la Chrome Web Store.',
      button: 'Añadir a Chrome',
      note: 'Gratis, sin necesidad de cuenta',
    },
    footer: {
      tagline: 'Herramientas para desarrolladores en cada pestaña nueva.',
      status: 'Todas las herramientas funcionan sin conexión',
      product: 'Producto',
      install: 'Instalar',
      account: 'Cuenta',
      openSource: 'Código abierto',
      repoExtension: 'Extensión',
      companion: 'Descargar la app complementaria',
      repoCompanion: 'App complementaria',
      repoWebsite: 'Sitio web',
      thirdParty: 'Licencias de terceros',
      fonts: 'Licencias de fuentes',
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
    /**
     * The live tool on a tool page (docs/live-tools.md): its section's heading and note, the static example shown
     * until the tool is on the page (and without script), the labels of a worked example's input and result where the
     * tool's field has no name of its own, and the line with the store button under the tool.
     */
    live: {
      heading: 'Pruébala aquí',
      note: 'La misma herramienta que en la extensión, funcionando en esta página: lo que pegues se queda en tu navegador.',
      example: 'Ejemplo',
      input: 'Entrada',
      result: 'Resultado',
      loading: 'Cargando la herramienta…',
      more: 'Tenla en cada pestaña nueva, sin conexión, con 40+ herramientas más. Gratis, sin cuenta.',
      licences: 'Licencias de terceros del código de la herramienta',
      expand: 'Ampliar',
      expandHint: 'Mostrar la herramienta en toda la ventana',
      collapse: 'Reducir',
      collapseHint: 'Volver a la página (Esc)',
      fold: 'Ocultar',
      foldHint: 'Recoger la herramienta en una franja: lo que contiene se conserva',
      unfold: 'Mostrar',
      unfoldHint: 'Volver a mostrar la herramienta',
    },
    compare: {
      lead: 'El original a la izquierda, el texto modificado a la derecha: la misma página de comparación que en la extensión. Abre o pega tus propios textos, o pulsa el lápiz sobre un lado para editarlo, y la comparación te sigue mientras escribes.',
      open: 'Comparar aquí',
      size: 'Descarga el editor una sola vez: {size} MB. Tu navegador lo guarda para tu próxima visita.',
      loading: 'Cargando el editor…',
      failed: 'El editor no se cargó. La extensión tiene la misma comparación.',
      unsupported:
        'Este navegador no puede ejecutar el editor: necesita WebGL 2. La extensión tiene la misma comparación.',
      licences: 'Licencias de terceros del código del editor',
    },
    /** "In the guide" on a tool page: the guide's pages about the tool (src/lib/tools/guide.ts). */
    guide: {
      heading: 'En la guía',
      topics: {
        tools: { title: 'Herramientas', reason: 'Cómo abrir una herramienta, su historial y qué es gratis.' },
        privacy: {
          title: 'Privacidad y datos',
          reason: 'Qué se queda en tu ordenador y qué llega a nuestro servidor.',
        },
        pro: { title: 'Pro', reason: 'Opciones recordadas y el historial de tus herramientas.' },
        projects: { title: 'Proyectos', reason: 'Tus repositorios, sus cambios y diffs, con el companion.' },
      },
    },
    /** /tools/: the tool pages by category. */
    index: {
      names: { 'text-diff': 'Text Diff — comparar código' },
      crumb: 'Herramientas',
      title: 'Herramientas para desarrolladores',
      description:
        'Herramientas de DevTab.Dev, extensión para Chrome, Edge y Firefox, por categoría: formato, codificación, conversores, cripto, texto, web, hora y generadores.',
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
    /** A film of the guide on its page, and the Video guide (src/lib/docs/films.ts): `steps` folds its captions as text. */
    film: {
      film: 'Vídeo',
      next: 'Siguiente',
      undo: 'Cómo deshacerlo',
      steps: 'Los pasos por escrito',
      playFrom: 'Reproducir desde {time}',
      length: 'Duración',
      pro: 'Pro',
      sections: {
        install: 'Instalación',
        start: 'La página de inicio',
        tools: 'Herramientas',
        projects: 'Proyectos',
        files: 'Archivos y editor',
        scratches: 'Borradores',
        compare: 'Comparar código',
        git: 'Cambios y commits',
        log: 'Git log y ramas',
        history: 'Historial local',
        terminal: 'Terminal',
        settings: 'Configuración',
        pro: 'Pro',
      },
    },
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
