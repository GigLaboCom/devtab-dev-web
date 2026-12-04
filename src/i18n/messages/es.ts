/**
 * Spanish. Keys are English's (`messages/en.ts`), the strings are Spanish.
 * A working translation of the working English texts (README.md, "Texts
 * awaiting the owner"): translated again once the owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import en, { type Messages } from './en.ts';

export default {
  language: { name: 'Español' },
  site: {
    name: wordmark,
    skipToContent: 'Saltar al contenido',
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
      perMemberMonth: 'por miembro al mes',
      perMemberYear: 'por miembro al año',
      fromMembers: '{price} cada uno a partir de {count} miembros',
      teamsHeading: 'Para equipos',
      teamsIntro:
        'Una suscripción para todo el equipo. Invita a los miembros por correo; cada uno conecta sus propios navegadores.',
      free: 'Gratis',
      freeNote: 'Gratis para siempre',
      choose: 'Elegir {name}',
      soon: 'Próximamente',
      notOpen: 'Las compras aún no están abiertas.',
      trial: 'Prueba Pro gratis durante {days} días. Sin tarjeta.',
      trialStart: 'Empezar la prueba gratuita',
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
      errorMembers: 'Elige entre {min} y 1000 miembros.',
      errorSignedOut: 'Ya no tienes la sesión iniciada. Vuelve a iniciar sesión para comprar.',
      errorGuestOff: 'Ahora mismo no se puede comprar sin cuenta. Inicia sesión para comprar.',
      errorPayments: 'No se pudo iniciar el pago. Inténtalo más tarde.',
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
    terms: {
      title: 'Condiciones de uso',
      description:
        'Condiciones de uso de la extensión DevTab.Dev, su aplicación y este sitio web: planes, prueba gratuita, licencias, cancelación, reembolsos y responsabilidad.',
      heading: 'Condiciones de uso',
      updated: 'Última actualización: 1 de diciembre de 2026',
      intro:
        'Te damos la bienvenida a DevTab.Dev, ofrecido por {operator}. Al instalar o usar la extensión DevTab.Dev para Chrome, su aplicación complementaria o este sitio web, aceptas estas condiciones. Si no estás de acuerdo, por favor no los uses.',
      sections: [
        {
          heading: 'Qué es DevTab.Dev',
          paragraphs: ['DevTab.Dev es una extensión de Chrome con:'],
          items: [
            'herramientas para desarrolladores en la página de nueva pestaña, que funcionan sin conexión, en tu navegador;',
            'una aplicación complementaria opcional en tu ordenador que muestra los cambios que los agentes de programación hacen en tus repositorios, para revisarlos antes de confirmarlos;',
            'Pro, una suscripción de pago que añade memoria a las herramientas: su historial y su archivo, las opciones guardadas y la copia automática tras generar.',
          ],
        },
        {
          heading: 'Planes y precios',
          paragraphs: [
            'Todas las herramientas son gratuitas y funcionan por completo, sin cuenta. Pro es una suscripción que se paga mensual o anualmente; los planes de equipo se pagan por miembro.',
            'La página de planes y la página de pago muestran los precios vigentes, el periodo de facturación y los impuestos aplicables. El precio que ves al pagar es el que pagas.',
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
            'Comprar y administrar Pro requiere una cuenta en este sitio web; la extensión en sí no necesita ninguna. Cuando se ofrece, puedes comprar sin cuenta, y entonces te enviamos por correo un enlace para abrir una.',
            'Mantén en secreto tus datos de inicio de sesión: eres responsable de lo que se haga con tu cuenta. Podemos suspender o cerrar una cuenta que incumpla estas condiciones.',
          ],
          items: [],
        },
        {
          heading: 'Claves de licencia',
          paragraphs: [
            'Una compra te da una clave de licencia que activa Pro en la extensión. Una licencia funciona en un número limitado de navegadores a la vez; puedes liberar un navegador desde la extensión o desde tu cuenta.',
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
            'Los pagos los procesa Stripe; nunca vemos ni guardamos los datos de tu tarjeta. La página de pago muestra quién te vende la suscripción y, cuando la vende Stripe, sus condiciones se aplican a la venta, a los recibos y a la asistencia con los pagos.',
          ],
          items: [],
        },
        {
          heading: 'Renovación y cancelación',
          paragraphs: [
            'Una suscripción se renueva al final de cada periodo hasta que la canceles. Puedes cancelarla en cualquier momento desde tu cuenta; Pro sigue activo hasta el final del periodo que has pagado.',
            'Cuando Pro termina, no se borra nada de lo que guardaste en la extensión.',
          ],
          items: [],
        },
        {
          heading: 'Reembolsos',
          paragraphs: [
            'Pro es contenido digital que se suministra en cuanto pagas. Al pagar aceptas que el suministro comience de inmediato y reconoces que entonces pierdes tu derecho de desistimiento (Directiva 2011/83/UE, artículo 16, letra m; en Alemania, § 356(5) BGB). Por ello, los pagos no se reembolsan una vez iniciado un periodo.',
            'Esto no afecta a tus derechos legales si Pro no funciona como se describe. Escríbenos a {email} y lo solucionaremos o te reembolsaremos.',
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
      updated: 'Última actualización: 1 de diciembre de 2026',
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
            'La extensión no pide acceso a los sitios que visitas. Si lo permites, lee tus sitios más visitados y sus iconos para mostrarlos en la nueva pestaña; eso se queda en tu dispositivo.',
            'Planes Pro. En la versión gratuita, la extensión descarga la lista de planes Pro de nuestro servidor solo cuando pulsas Ver los planes o Reintentar; con Pro, además actualiza la lista cuando abres Configuración y la lista tiene más de un día. La solicitud no contiene nada sobre ti ni sobre lo que haces en las herramientas; tu navegador añade solo lo que añade a cualquier solicitud (tu dirección IP y el nombre y la versión del navegador).',
            'Licencia Pro. Cuando activas Pro, la extensión envía a nuestro servidor de licencias la clave de licencia que introdujiste y un número aleatorio que crea para esta instalación, para confirmar la compra. Después, aproximadamente una vez por semana mientras usas la extensión, envía solo el número de licencia, el número de esa instalación y un secreto aleatorio emitido para ella. Nunca envía nada de lo que escribes, pegas o abres en las herramientas, ni tus ajustes ni tu historial. Desactivar Pro en Configuración elimina la licencia de este navegador y libera la instalación en el servidor.',
          ],
          items: [],
        },
        {
          heading: 'La aplicación complementaria',
          paragraphs: [
            'La aplicación complementaria se ejecuta en tu ordenador. Lee solo los repositorios que registras en ella, guarda su historial local en tu ordenador y se comunica con la extensión mediante la mensajería nativa de Chrome. Nada de lo que lee se nos envía. Cuando haces push desde ella, tu ordenador se comunica con tu propio remoto de git, como siempre hace git.',
          ],
          items: [],
        },
        {
          heading: 'Tu cuenta en este sitio web',
          paragraphs: ['Solo necesitas una cuenta para comprar y administrar Pro. Para ella guardamos:'],
          items: [
            'tu dirección de correo electrónico y cómo inicias sesión; con Google, el nombre y la dirección que Google transmite;',
            'cuándo se creó la cuenta y cuándo se inició sesión por última vez;',
            'tus sesiones de inicio de sesión, con la dirección IP y el navegador desde los que se abrieron, y un registro de los eventos de inicio de sesión, que lleva nuestro servicio de inicio de sesión.',
          ],
        },
        {
          heading: 'Compras',
          paragraphs: [
            'Stripe se encarga de los pagos. Los datos de tu tarjeta, tu dirección de facturación y tu país se quedan con Stripe, nunca con nosotros. A Stripe solo le enviamos un número aleatorio para el pago, el precio que elegiste, el idioma de la página de pago y las direcciones a las que devolverte a nuestro sitio web. Tu dirección de correo electrónico y tu nombre los introduces tú mismo en Stripe.',
            'De Stripe guardamos el número de cliente que vincula tu cuenta con tus pagos, para que puedas administrar la suscripción, y los eventos de pago, que incluyen tu dirección de correo electrónico, durante 90 días.',
          ],
          items: [],
        },
        {
          heading: 'Licencias',
          paragraphs: [
            'De cada licencia guardamos su número y de quién es, los números aleatorios de las instalaciones activadas con ella, y cuándo se activó y se comprobó por última vez cada una. No guardamos nada sobre cómo usas las herramientas. Las claves de licencia se guardan solo como hashes. Nuestro servidor de licencias no guarda direcciones IP; las mantiene en memoria unos minutos para limitar la frecuencia con la que una misma dirección puede llamarlo.',
          ],
          items: [],
        },
        {
          heading: 'Correos electrónicos',
          paragraphs: [
            'Enviamos los correos que necesitas: para iniciar sesión o establecer una contraseña, con tu clave de licencia tras una compra, y sobre tu suscripción. Pasan por nuestro servicio de correo.',
          ],
          items: [],
        },
        {
          heading: 'Analíticas y cookies',
          paragraphs: [
            'Este sitio web puede usar Google Analytics 4 para contar las visitas. Hasta que permitas las analíticas, solo recibe pings sin cookies, sin identificador. A los visitantes de la UE se les pregunta primero; para saber si lo eres, el sitio web consulta a nuestro propio servidor, que responde solo sí o no. La política de cookies enumera cada cookie y cada valor almacenado, y allí puedes cambiar tu elección.',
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
            'Google: el inicio de sesión con Google, si lo eliges, y Google Analytics, si lo permites;',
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
            'Puedes pedirnos una copia de tus datos, su rectificación o supresión, la limitación u oposición a su uso, y recibirlos en un formato portátil; puedes retirar un consentimiento en cualquier momento. Para eliminar tu cuenta, escribe a {email}. También puedes presentar una reclamación ante una autoridad de protección de datos.',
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
          heading: 'Cambios en esta política',
          paragraphs: [
            'Podemos actualizar esta política; la fecha de arriba indica cuándo cambió por última vez. Esta política está redactada en inglés; las traducciones se ofrecen por comodidad y prevalece el texto en inglés.',
          ],
          items: [],
        },
      ],
    },
    impressum: {
      title: 'Aviso legal',
      description:
        'Quién ofrece DevTab.Dev y este sitio web, y cómo contactar con nosotros: nombre, dirección, representante y dirección de contacto del proveedor (Impressum).',
      heading: 'Aviso legal (Impressum)',
      provider: 'Ofrecido por',
      representedBy: 'Representado por',
      contact: 'Contacto',
      email: 'Correo electrónico',
      website: 'Sitio web',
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
          'Nos permiten contar las visitas y ver qué páginas se leen, para poder mejorar el sitio. Usamos Google Analytics 4. Hasta que las permitas, solo recibe pings sin cookies y sin identificador.',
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
          purpose: 'Google Analytics 4: distingue las visitas, solo cuando permites las analíticas',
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
  // English placeholders until the owner's texts (en.ts, `landing`).
  landing: en.landing,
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
      LIVE_INPUT: 'Se comprueba en cada cambio: hasta {value} caracteres.',
      MAX_DEPTH: 'Anidamiento: hasta {value} niveles.',
      MAX_TOKEN: 'Token: hasta {value} caracteres.',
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
    shot: 'Imagen de un paso: {title}.',
    shotPending: 'La imagen de este paso se está preparando.',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'No hay ninguna página en esta dirección.',
    heading: 'Página no encontrada',
    message: 'No hay ninguna página en esta dirección.',
    home: 'Ir a la página de inicio',
  },
} satisfies Messages;
