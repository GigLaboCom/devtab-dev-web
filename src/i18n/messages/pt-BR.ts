/**
 * Brazilian Portuguese. Keys are English's (`messages/en.ts`), the strings
 * are Brazilian Portuguese. A working translation of the working English
 * texts (README.md, "Texts awaiting the owner"): translated again once the
 * owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import type { Messages } from './en.ts';

export default {
  language: { name: 'Português (Brasil)' },
  site: {
    name: wordmark,
    skipToContent: 'Pular para o conteúdo',
    account: 'Conta',
    github: 'Código-fonte no GitHub',
    /** The name of a page's table of contents (src/components/WithAside.astro). */
    onThisPage: 'Nesta página',
    themeSystem: 'Tema: o do sistema. Mudar para claro',
    themeLight: 'Tema: claro. Mudar para escuro',
    themeDark: 'Tema: escuro. Mudar para o do sistema',
    languageSwitch: 'Idioma',
  },
  pages: {
    home: {
      title: wordmark,
      description: 'Uma extensão do Chrome para comparar e revisar código.',
    },
    pro: {
      title: 'Planos Pro',
      description: 'Os planos Pro e seus preços.',
      heading: 'Planos Pro',
      listLabel: 'Planos Pro',
      perMonth: 'por mês',
      perYear: 'por ano',
      once: 'pagamento único',
      plusVat: '+ impostos',
      perMemberMonth: 'por membro por mês',
      perMemberYear: 'por membro por ano',
      fromMembers: '{price} cada, a partir de {count} membros',
      teamsHeading: 'Para equipes',
      teamsIntro:
        'Uma assinatura para a equipe toda. Convide membros por e-mail; cada um conecta os próprios navegadores.',
      free: 'Grátis',
      freeNote: 'Grátis para sempre',
      choose: 'Escolher {name}',
      soon: 'Em breve',
      current: 'Seu plano',
      switch: 'Mudar para {name}',
      included: 'Incluído no seu plano',
      notOpen: 'As compras ainda não estão abertas.',
      trial: 'Experimente o Pro grátis por {days} dias. Sem cartão.',
      trialStart: 'Começar o teste grátis',
      owned: 'Você tem o Pro.',
      manage: 'Gerenciar sua licença',
      empty: 'Ainda não há planos.',
      unavailable: 'Não foi possível carregar os planos. Tente novamente mais tarde.',
    },
    signIn: {
      title: 'Entrar',
      description: 'Entre com seu endereço de e-mail.',
      heading: 'Entrar',
      intro: 'Vamos enviar um e-mail com um link para entrar e um código.',
      emailLabel: 'Endereço de e-mail',
      send: 'Enviar o e-mail',
      sent: 'Enviamos um link para entrar e um código para {email}.',
      sentNote: 'Abra o link neste navegador ou digite o código aqui.',
      codeLabel: 'Código',
      verify: 'Entrar',
      otherAddress: 'Usar outro endereço',
      signedIn: 'Você entrou como {email}.',
      signOut: 'Sair',
      unavailable: 'Não é possível entrar agora.',
      or: 'ou',
      google: 'Continuar com o Google',
      passwordLabel: 'Senha',
      signInPassword: 'Entrar',
      forgot: 'Esqueceu a senha?',
      noAccount: 'Ainda não tem conta?',
      signUp: 'Criar uma conta',
      passwordChanged: 'Sua nova senha foi salva.',
      errorEmail: 'Digite um endereço de e-mail válido.',
      errorSend: 'Não foi possível enviar o e-mail. Tente novamente mais tarde.',
      errorCode: 'Este código está errado ou expirou.',
      errorLink: 'Este link não funcionou. Digite o código do e-mail.',
      errorRate: 'Tentativas demais. Tente novamente mais tarde.',
      errorCredentials: 'O endereço de e-mail ou a senha está errado.',
      errorUnconfirmed: 'Confirme seu endereço primeiro: abra o link ou digite o código do e-mail que enviamos.',
      errorFailed: 'Não foi possível entrar. Tente novamente mais tarde.',
      errorGoogle: 'Não foi possível entrar com o Google. Tente novamente ou use outra forma.',
      errorPasswordWeak: 'Esta senha é fraca demais. Escolha uma mais longa.',
      errorPasswordLong: 'Esta senha é longa demais: use no máximo 72 caracteres.',
      errorPasswordMismatch: 'As duas senhas não coincidem.',
      errorInvite: 'Este link expirou ou já foi usado. Entre com o endereço com que você pagou.',
    },
    signUp: {
      title: 'Criar uma conta',
      description: 'Crie uma conta com seu endereço de e-mail e uma senha.',
      heading: 'Criar uma conta',
      intro: 'Vamos enviar um e-mail para confirmar o endereço.',
      confirmLabel: 'Repita a senha',
      submit: 'Criar a conta',
      haveAccount: 'Já tem uma conta?',
      signIn: 'Entrar',
      errorExists: 'Já existe uma conta com este endereço. Entre nela.',
    },
    forgotPassword: {
      title: 'Esqueceu a senha',
      description: 'Receba um e-mail para definir uma nova senha.',
      heading: 'Esqueceu a senha',
      intro: 'Vamos enviar um e-mail com um link e um código para definir uma nova senha.',
      sent: 'Se existir uma conta com {email}, enviamos para ela um link e um código.',
      verify: 'Continuar',
      back: 'Voltar para entrar',
      errorLink: 'Este link não funcionou. Digite o código do e-mail ou peça um novo.',
    },
    resetPassword: {
      title: 'Definir uma nova senha',
      description: 'Escolha uma nova senha para sua conta.',
      heading: 'Definir uma nova senha',
      intro: 'Escolha uma nova senha para {email}.',
      passwordLabel: 'Nova senha',
      confirmLabel: 'Repita a nova senha',
      submit: 'Salvar a senha',
      expired:
        'Esta página só funciona logo depois que você abre o link, ou digita o código, de um e-mail de redefinição de senha.',
      again: 'Pedir um novo e-mail',
      errorSame: 'A nova senha precisa ser diferente da antiga.',
      errorUpdate: 'Não foi possível salvar a senha. Tente novamente mais tarde.',
    },
    connect: {
      title: 'Conectar a extensão',
      description: 'Conecte a extensão deste navegador à sua conta.',
      heading: 'Conectar a extensão',
      working: 'Conectando a extensão deste navegador…',
      connected: 'Pronto: a extensão deste navegador agora tem sua licença.',
      noExtension: 'A extensão não está instalada neste navegador, ou é uma versão que não consegue se conectar.',
      noLicence: 'Sua conta ainda não tem uma licença ativa.',
      seats: 'Sua licença já está ativa em todos os navegadores que ela permite. Desconecte um primeiro.',
      inactive: 'Sua licença não está ativa: a assinatura terminou ou a chave foi bloqueada.',
      failed: 'Não foi possível conectar a extensão. Tente novamente ou digite sua chave de licença na extensão.',
      keyNote: 'Você sempre pode digitar sua chave de licença na extensão.',
      plans: 'Ver os planos',
    },
    checkout: {
      title: 'Finalizar compra',
      description: 'Compre um plano, com ou sem conta.',
      heading: 'Finalizar compra',
      membersLabel: 'Membros',
      membersNote: 'Pelo menos {count}. Você pode mudar o número na página de pagamento, e depois.',
      signedInAs: 'Você está comprando como {email}: a licença vai para esta conta.',
      notYou: 'Não é você?',
      pay: 'Continuar para o pagamento',
      guestNote:
        'Não precisa de conta: a página de pagamento pede seu endereço de e-mail, e a licença vai para a conta desse endereço. Se ainda não houver uma, enviaremos por e-mail um link para abri-la.',
      payGuest: 'Comprar sem conta',
      signInFirst: 'Entre para comprar: a licença vai para sua conta.',
      signInToBuy: 'Entrar para comprar',
      continueHeading: 'Para o pagamento',
      continueNote: 'Levando você para a página de pagamento…',
      continue: 'Continuar para o pagamento',
      notForSale: 'Este plano não pode ser comprado agora.',
      plans: 'Ver os planos',
      errorUnavailable: 'Este plano não pode ser comprado agora.',
      errorOwned: 'Você já tem um plano pago. Mude de plano em vez de comprar outro.',
      errorMembers: 'Escolha de {min} a 1000 membros.',
      errorSignedOut: 'Você não está mais conectado. Entre novamente para comprar.',
      errorGuestOff: 'Comprar sem conta não está disponível agora. Entre para comprar.',
      errorPayments: 'Não foi possível iniciar o pagamento. Tente novamente mais tarde.',
      modalLabel: 'Pagamento',
      modalClose: 'Fechar',
      modalLoading: 'Carregando o formulário de pagamento…',
    },
    trial: {
      title: 'Teste grátis',
      description: 'Experimente o Pro grátis, sem cartão.',
      heading: 'Teste grátis',
      intro: 'Experimente o Pro grátis por {days} dias. Sem cartão, e nada é cobrado quando ele termina.',
      signedInAs: 'Você está começando como {email}. Um teste por endereço de e-mail.',
      start: 'Começar o teste grátis',
      signInNote: 'Entre para começar: o teste pertence à sua conta, um por endereço de e-mail.',
      signIn: 'Entrar para começar',
      off: 'Nenhum teste grátis é oferecido agora.',
      plans: 'Ver os planos',
      startedHeading: 'Seu teste começou',
      startedNote: 'Ele vai até {date}.',
      keyLabel: 'Sua chave de licença',
      keyNote: 'Copie agora: ela é mostrada só uma vez. Conectar pela sua conta não precisa de chave.',
      connect: 'Conectar a extensão',
      errorUsed: 'Este endereço de e-mail já teve um teste grátis.',
      errorNotEligible: 'O teste grátis é para quem ainda não comprou uma licença.',
      errorSignedOut: 'Você não está mais conectado. Entre novamente para começar o teste.',
      errorUnavailable: 'Não foi possível começar o teste. Tente novamente mais tarde.',
    },
    thanks: {
      title: 'Sua compra',
      description: 'Como foi sua compra.',
      heading: 'Sua compra',
      nothing:
        'Não há nada para mostrar aqui. Abra esta página no navegador em que você pagou, ou entre com o endereço com que você pagou.',
      open: 'Seu pagamento está sendo confirmado. Isso leva alguns segundos.',
      openGuest:
        'Quando ele for concluído, a licença vai para a conta do endereço com que você pagou. Se ainda não houver uma, enviaremos por e-mail um link para abri-la.',
      reload: 'Recarregar a página',
      waiting: 'Aguardando a confirmação do pagamento…',
      waitingSlow:
        'A confirmação está demorando mais que o normal. Recarregue a página em um minuto; sua chave de licença e os passos para conectar a extensão estarão aqui.',
      handing: 'Ativando o Pro no DevTab.Dev neste navegador…',
      active: 'O Pro agora está ativo no DevTab.Dev.',
      hasLicence: 'O DevTab.Dev neste navegador já tem uma licença. Para usar esta, insira a chave na extensão.',
      expired: 'Esta compra expirou antes de ser paga.',
      done: 'Obrigado! Sua licença está ativa.',
      keyLabel: 'Sua chave de licença',
      keyNote: 'Copie agora: ela é mostrada só uma vez. Você pode digitá-la na extensão em vez de conectar.',
      keyHint: 'Sua chave de licença termina em {hint}.',
      connect: 'Conectar a extensão',
      connectNote: 'Conecte a extensão deste navegador à sua conta; assim ela não precisa de chave.',
      setPassword: 'Definir uma senha',
      passwordNote: 'Opcional: para entrar com senha da próxima vez. Você sempre pode entrar por e-mail.',
      invited:
        'Veja seu e-mail: enviamos ao endereço com que você pagou um link para abrir sua conta. A licença está lá, e a conexão da extensão também.',
      existing: 'A licença está na sua conta. Entre com o endereço com que você pagou para conectar a extensão.',
      signIn: 'Entrar',
      plans: 'Ver os planos',
    },
    /** /pro/manage/: the signed-in person's licences and the provider's portal; awaiting the owner. */
    manage: {
      title: 'Suas licenças',
      description: 'Suas licenças Pro e sua assinatura.',
      heading: 'Suas licenças',
      signedInAs: 'Conectado como {email}.',
      none: 'Esta conta não tem licenças.',
      noneNote: 'Comprou com outro e-mail? Saia e entre com esse.',
      plans: 'Ver os planos',
      listLabel: 'Licenças',
      kindSubscription: 'Assinatura',
      kindLifetime: 'Vitalícia',
      kindTrial: 'Teste grátis',
      kindComplimentary: 'Cortesia',
      statusActive: 'Ativa',
      statusEnded: 'Encerrada',
      statusRevoked: 'Revogada',
      renews: 'Renova em {date}.',
      // English placeholder, to be translated.
      nextPlan: '{name} starts on {date}.',
      endsOn: 'Termina em {date}.',
      endedOn: 'Terminou em {date}.',
      trialEnds: 'O teste termina em {date}.',
      noEnd: 'Sem data de término.',
      lifetimeNote: 'Paga uma única vez: não renova e não há assinatura para gerenciar.',
      trialNote: 'Um teste termina sozinho: não há nada a cancelar e nada é cobrado.',
      complimentaryNote: 'Concedida sem pagamento: não há assinatura para gerenciar.',
      key: 'Chave de licença terminada em {hint}',
      portal: 'Gerenciar assinatura',
      portalNote:
        'Altere o plano, cancele ou retome, atualize o cartão e obtenha as faturas na página do provedor de pagamento.',
      checkNow:
        'As alterações chegam à extensão na próxima verificação. Para vê-las na hora, clique em “Verificar agora” na extensão.',
      continueHeading: 'Rumo à sua assinatura',
      continueNote: 'Abrindo a página do provedor de pagamento…',
      continue: 'Continuar',
      errorNotFound: 'Esta licença não está na sua conta.',
      errorNoProvider: 'Esta licença não tem assinatura para gerenciar.',
      errorSignedOut: 'Você não está mais conectado. Entre de novo para gerenciar sua assinatura.',
      errorUnavailable: 'Não foi possível abrir a página do provedor de pagamento. Tente novamente mais tarde.',
      errorLoad: 'Não foi possível carregar suas licenças. Tente novamente mais tarde.',
      switchHeading: 'Mudar para {name}',
      switchNow:
        'Hoje você paga o preço do plano {name}, menos a parte não usada do seu plano atual. A próxima página mostra o valor antes de você confirmar.',
      switchLater:
        'O plano {name} começa em {date}, quando acabar o período que você pagou. Nada é cobrado hoje e nada é reembolsado.',
      switchLaterNoDate:
        'O plano {name} começa quando acabar o período que você pagou. Nada é cobrado hoje e nada é reembolsado.',
      switchLifetime:
        'Você paga o preço do plano {name} uma única vez, menos a parte não usada do seu plano atual. Depois, sua assinatura é cancelada sozinha, sem novas cobranças.',
      switchSame: '{name} é o plano que você já tem.',
      switchNothing: 'Você tem o plano {name}: não há nada para mudar.',
      errorNotSubscription: 'Esta licença não tem uma assinatura ativa da qual mudar.',
    },
    terms: {
      title: 'Termos de uso',
      description:
        'Os termos de uso da extensão DevTab.Dev, do seu app complementar e deste site: planos, teste, licenças, cancelamento, reembolsos e responsabilidade.',
      heading: 'Termos de uso',
      updated: 'Última atualização: 11 de dezembro de 2026',
      intro:
        'Boas-vindas ao DevTab.Dev, fornecido por {operator}. Ao instalar ou usar a extensão DevTab.Dev para Chrome, o app complementar dela ou este site, você concorda com estes termos. Se não concordar, não os use.',
      sections: [
        {
          heading: 'O que é o DevTab.Dev',
          paragraphs: ['O DevTab.Dev é uma extensão do Chrome com:'],
          items: [
            'ferramentas para desenvolvedores na página de nova guia, que funcionam offline, no seu navegador;',

            // English placeholder, to be translated.
            'an optional companion app on your computer that gives the extension your local repositories (files, changes, commits) and a terminal;',

            // English placeholder, to be translated.
            'Pro, a paid plan that adds memory to the tools (their history, saved options) and more; the plans page lists it all.',
          ],
        },
        {
          heading: 'Planos e preços',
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
          heading: 'Teste grátis',
          paragraphs: [
            'Podemos oferecer um teste grátis do Pro, sem cartão, pelo número de dias que a página de planos mostra. O teste é um por endereço de e-mail e exige uma conta; não é oferecido depois de uma compra. Ele termina sozinho, e nada é cobrado.',
          ],
          items: [],
        },
        {
          heading: 'Sua conta',
          paragraphs: [
            // English placeholder, to be translated.
            'The extension needs no account. The free trial and managing Pro need one on this website. Where it is offered, you can buy without signing in: the licence goes to the account of the e-mail address you pay with, and if there is none, we open one and e-mail you a link to it.',
            'Mantenha seus dados de acesso só para você: você é responsável pelo que for feito com a sua conta. Podemos suspender ou encerrar uma conta que viole estes termos.',
          ],
          items: [],
        },
        {
          heading: 'Chaves de licença',
          paragraphs: [
            // English placeholder, to be translated.
            'A purchase gives you a licence key that turns on Pro in the extension. A licence works in a limited number of browsers at a time; deactivating Pro in one of them in the extension frees its place.',
            'Não publique nem revenda sua chave. Podemos revogar uma chave que seja compartilhada publicamente, e uma licença termina quando o pagamento dela é reembolsado ou contestado.',
          ],
          items: [],
        },
        {
          heading: 'Uso aceitável',
          paragraphs: ['Você concorda em não:'],
          items: [
            'contornar a verificação de licença que ativa o Pro, nem ajudar outras pessoas a fazê-lo;',
            'usar o DevTab.Dev para qualquer fim ilegal, prejudicial ou enganoso;',
            'interferir nos nossos servidores ou no uso deles por outras pessoas, nem sobrecarregá-los.',
          ],
        },
        {
          heading: 'Pagamentos',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, as the checkout shows before you pay. Link’s terms apply to the sale, the receipts and payment support, and your bank statement may name Link. We never see or store your card details.',
          ],
          items: [],
        },
        {
          heading: 'Renovação e cancelamento',
          paragraphs: [
            // English placeholder, to be translated.
            'A subscription renews at the end of each period until you cancel it. You can cancel at any time from your account; Pro stays on until the end of the period you paid for. Lifetime does not renew: there is nothing to cancel.',
            'Quando o Pro termina, nada do que você salvou na extensão é apagado.',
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
          heading: 'O código-fonte e o nome',
          paragraphs: [
            'O código-fonte da extensão é publicado sob a Fair Core License (FCL-1.0-ALv2). Estes termos não restringem os direitos que essa licença dá sobre o código. O nome DevTab.Dev e seus ícones não são licenciados: uma versão compilada por você deve usar um nome seu.',
          ],
          items: [],
        },
        {
          heading: 'Seu conteúdo',
          paragraphs: [
            'O que você digita, cola ou abre nas ferramentas, e seus repositórios, continuam sendo seus e ficam no seu computador. Não os recebemos; a política de privacidade diz o que recebemos.',
          ],
          items: [],
        },
        {
          heading: 'Sem garantia e nossa responsabilidade',
          paragraphs: [
            'As ferramentas e a revisão rodam no seu computador; confira os resultados antes de confiar neles. O DevTab.Dev é fornecido como está, sem garantias além das exigidas por lei.',
            'Na medida em que a lei permitir, não somos responsáveis por perda de dados, lucros ou negócios, nem por danos indiretos, e nossa responsabilidade total se limita ao que você nos pagou nos últimos 12 meses. Isso não limita a responsabilidade por dolo, culpa grave, lesão à vida, ao corpo ou à saúde, nem onde a lei não permite um limite.',
          ],
          items: [],
        },
        {
          heading: 'Encerramento',
          paragraphs: [
            'Você pode deixar de usar o DevTab.Dev a qualquer momento. Podemos suspender ou encerrar seu acesso se você violar estes termos.',
          ],
          items: [],
        },
        {
          heading: 'Alterações destes termos',
          paragraphs: [
            'Podemos alterar estes termos; a data no início diz quando eles mudaram pela última vez. Avisaremos você por e-mail de uma alteração que afete uma assinatura paga antes de ela passar a valer.',
          ],
          items: [],
        },
        {
          heading: 'Lei aplicável',
          paragraphs: [
            'Estes termos são regidos pelas leis da Alemanha, sem as suas regras sobre conflito de leis. Se você é consumidor na UE, também mantém a proteção das leis imperativas do seu país.',
            'Estes termos foram escritos em inglês; as traduções são para sua conveniência, e o texto em inglês prevalece.',
          ],
          items: [],
        },
        {
          heading: 'Contato',
          paragraphs: ['Dúvidas sobre estes termos: {email} ou {site}.'],
          items: [],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidade',
      description:
        'O que a extensão DevTab.Dev, seu app complementar e este site coletam, por quê, onde é guardado e por quanto tempo, e como exercer seus direitos.',
      heading: 'Política de privacidade',
      updated: 'Última atualização: 11 de dezembro de 2026',
      intro:
        'O DevTab.Dev foi feito para manter seu trabalho no seu computador. Esta política explica o que a extensão, o app complementar dela e este site fazem com dados, e o pouco que recebemos.',
      sections: [
        {
          heading: 'Quem é o responsável',
          paragraphs: [
            'O controlador dos seus dados pessoais é {operator}. Escreva para {email} sobre qualquer assunto desta política.',
          ],
          items: [],
        },
        {
          heading: 'A extensão',
          paragraphs: [
            'As ferramentas rodam no seu navegador e nunca enviam o que você digita, cola ou abre nelas. Suas configurações, e o histórico das ferramentas enquanto você o mantém ativado, ficam no armazenamento da extensão no seu dispositivo; os segredos no histórico são guardados apenas criptografados com sua senha mestra. Você pode apagá-los a qualquer momento na extensão.',
            'A extensão não pede acesso aos sites que você visita, não injeta nada em páginas da web e não contém código de análise, publicidade ou rastreamento. Todo o código dela vem empacotado com ela; ela não carrega código da internet.',

            // English placeholder, to be translated.
            'Pro plans. In the free version the extension downloads the list of Pro plans from our server only when you press See plans or Try again; with Pro it also refreshes the list when you open Settings and the list is older than a day. The request names at most the language the extension is shown in, and nothing else about you or what you do in the tools; your browser adds only what it adds to any request (your IP address and the browser’s name and version).',

            // English placeholder, to be translated.
            'Pro licence. When you activate Pro, the extension sends the licence key you entered and a random number it creates for this installation to our licence server, to confirm the purchase. After that, about once a week while you use the extension, it sends only the licence number, that installation number and a random secret issued for it; the answer says whether Pro is still on, or, when a licence has ended, gives the one that replaced it in your account. It also downloads the public keys it checks these answers with. It never sends anything you type, paste or open in the tools, your settings or your history. Deactivating Pro in Settings removes the licence from this browser and frees the installation on the server.',
            'Conexão a partir deste site. Só páginas deste site podem falar com a extensão. Quando você está conectado e conecta o Pro daqui, a página pergunta à extensão o número da instalação e se o Pro está ativo, e entrega a ela a ativação que criou para sua conta; após uma compra sem conta, entrega a chave de licença que acabou de mostrar a você.',
            // English placeholder, to be translated.
            'Scratches. Scratch files are kept in the extension’s storage on your device. With the companion connected they are also kept as files in its folder on your computer, unless you turn that off in Settings. If you turn on Chrome sync for them there, Chrome copies them through your Google account to your other computers; that copy is between you and Google, and we do not receive it.',
          ],
          items: [],
        },
        {
          heading: 'Para que servem as permissões da extensão',
          paragraphs: [
            // English placeholder, to be translated.
            'Each permission is used only for the feature named here. The optional ones are asked for only when you switch that feature on, and can be removed again; what they read is never sent to us or to anyone else.',
          ],
          items: [
            // English placeholder, to be translated.
            'storage: keeps your settings and your work in the extension on your device; with Chrome sync only the scratches, and only if you turn that on;',
            'search: envia uma pesquisa que você digita na nova guia ao mecanismo de busca escolhido no Chrome;',
            'topSites e favicon (opcionais): os blocos de Mais visitados e os ícones dos sites;',
            'history (opcional): os blocos de Abertos recentemente; a extensão nunca altera seu histórico;',
            'sessions e tabs (opcionais): os blocos de Fechados recentemente, só deste dispositivo;',

            // English placeholder, to be translated.
            'nativeMessaging (optional): talking to the companion app on your computer, for your projects and the terminal; asked for when you connect it;',
            'substituir a página de nova guia: a extensão mostra a página inicial dela em cada nova guia.',
          ],
        },
        {
          heading: 'Chrome Web Store: Limited Use (uso limitado)',
          paragraphs: [
            'O uso das informações recebidas pelas permissões da extensão segue a Chrome Web Store User Data Policy, incluindo os requisitos de Limited Use. Usamos essas informações apenas para oferecer os recursos descritos acima; não as vendemos, não as transferimos a terceiros, exceto quando necessário para esses recursos, por segurança ou por exigência legal, não as usamos para publicidade nem para avaliar crédito ou para empréstimos. Nenhuma pessoa as lê.',
          ],
          items: [],
        },
        {
          heading: 'O app complementar',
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
          heading: 'Sua conta neste site',
          paragraphs: [
            // English placeholder, to be translated.
            'You need an account only for Pro: for the free trial and to manage a purchase. If you buy without signing in, we open one for the e-mail address you pay with. For it we keep:',
          ],
          items: [
            'seu endereço de e-mail e como você entra; com o Google, o nome e o endereço que o Google repassa;',
            'quando a conta foi criada e quando você entrou pela última vez;',
            'suas sessões de login, com o endereço IP e o navegador de onde vieram, e um registro dos eventos de login, mantidos pelo nosso serviço de login.',
          ],
        },
        {
          heading: 'Compras',
          paragraphs: [
            // English placeholder, to be translated.
            'Pro is sold through Link, a service of Stripe, which takes the payments. Your card details, billing address and country stay with Stripe, never with us. We send Stripe only a random number for the checkout, the price you chose, the language of the checkout, the addresses to return you to our website and, if you are signed in, the e-mail address of your account. You enter anything else at Stripe yourself.',
            'Do Stripe guardamos o número de cliente que liga sua conta aos seus pagamentos, para que você possa gerenciar a assinatura, e os eventos de pagamento, que trazem seu endereço de e-mail, por 90 dias.',
          ],
          items: [],
        },
        {
          heading: 'Licenças',
          paragraphs: [
            'De cada licença guardamos o número e de quem ela é, os números aleatórios das instalações ativadas com ela, e quando cada uma foi ativada e verificada pela última vez. Não guardamos nada sobre como você usa as ferramentas. As chaves de licença são guardadas apenas como hashes. Nosso servidor de licenças não guarda endereços IP; ele os mantém na memória por alguns minutos para limitar a frequência com que um endereço pode chamá-lo.',
            // English placeholder, to be translated.
            'For a free trial we also keep a hash of the e-mail address, from which the address cannot be read, so that each address gets one trial. It stays when the account is deleted.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            // English placeholder, to be translated.
            'We send e-mails you need: to sign in or set a password, after a purchase, and about your subscription or trial. They go through our mail service.',
          ],
          items: [],
        },
        {
          heading: 'Análise e cookies',
          paragraphs: [
            'Este site pode usar o Google Analytics 4, que pode ser carregado pelo Google Tag Manager, para contar visitas. Até você permitir a análise, ele recebe apenas pings sem cookies, sem identificador. Visitantes da UE são consultados primeiro; para saber se você é um deles, o site pergunta ao nosso próprio servidor, que responde apenas sim ou não. A política de cookies lista cada cookie e valor armazenado, e nela você pode mudar sua escolha.',
          ],
          items: [],
        },
        {
          heading: 'Por que podemos usar seus dados',
          paragraphs: ['Conforme o RGPD, nos baseamos em:'],
          items: [
            'execução do nosso contrato com você: sua conta, compras, licenças e os e-mails de que elas precisam;',
            'seu consentimento: a análise, que você pode retirar a qualquer momento;',
            'nossos interesses legítimos: manter os serviços seguros e limitar abusos;',
            'obrigações legais: guardar registros de compras pelo tempo que a lei tributária exigir.',
          ],
        },
        {
          heading: 'Quem mais os processa',
          paragraphs: ['Usamos estes serviços, cada um apenas para a sua parte:'],
          items: [
            'Supabase: nosso banco de dados e login;',
            'Google: entrar com o Google, se você escolher, e o Google Analytics e o Google Tag Manager, se você permitir;',
            'Stripe (e Link, onde o Stripe vende a assinatura): pagamentos;',
            'nosso provedor de hospedagem, nosso serviço de e-mail e backups criptografados.',
          ],
        },
        {
          heading: 'Por quanto tempo guardamos',
          paragraphs: [
            'Sua conta e licenças, enquanto você mantiver a conta; eventos de pagamento, 90 dias; registros de compras, pelo tempo que a lei exigir. O que a extensão e o app complementar armazenam fica no seu computador até você apagar.',
          ],
          items: [],
        },
        {
          heading: 'Seus direitos',
          paragraphs: [
            // English placeholder, to be translated.
            'You may ask us for a copy of your data, to correct or delete it, to restrict or object to its use, and to receive it in a portable form; you may withdraw a consent at any time. To delete your account and its data, write to {email} from the address of the account: we delete it within 30 days, except the records of purchases the law requires us to keep and the hash a free trial leaves. You can delete what the extension and the companion app store on your computer yourself, in their settings or by removing them. You may also complain to a data protection authority.',
          ],
          items: [],
        },
        {
          heading: 'Segurança',
          paragraphs: [
            'Tudo o que trocamos trafega por HTTPS. Coletamos o mínimo possível, não vendemos nada e não compartilhamos dados com nenhum anunciante nem corretor de dados.',
          ],
          items: [],
        },
        {
          heading: 'Crianças',
          paragraphs: [
            'O DevTab.Dev é uma ferramenta para desenvolvedores de software e não é direcionado a crianças menores de 16 anos. Não coletamos conscientemente dados delas; se você acredita que uma criança nos deu dados, escreva para {email} e nós os excluiremos.',
          ],
          items: [],
        },
        {
          heading: 'Alterações desta política',
          paragraphs: [
            'Podemos atualizar esta política; a data no início diz quando ela mudou pela última vez. Esta política foi escrita em inglês; as traduções são para sua conveniência, e o texto em inglês prevalece.',
          ],
          items: [],
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      description: 'Quais cookies e dados armazenados este site usa e como escolher.',
      heading: 'Política de cookies',
      updated: 'Última atualização: dezembro de 2026',
      intro:
        'Esta página explica quais cookies e dados armazenados semelhantes este site usa, para que servem e como você pode escolher o que permitir.',
      whatTitle: 'O que são cookies?',
      whatText:
        'Cookies são pequenos arquivos que um site guarda no seu navegador. Este site também guarda alguns valores no armazenamento local do seu navegador, que para você funciona do mesmo jeito, então esta página também os conta.',
      categoriesTitle: 'As categorias',
      categories: {
        essential:
          'Necessários para o site funcionar: entrar, comprar e lembrar as escolhas que você faz aqui, como o tema e este consentimento. Não podem ser desativados e só são criados quando você usa o que precisa deles.',
        analytics:
          'Permitem contar as visitas e ver quais páginas são lidas, para podermos melhorar o site. Usamos o Google Analytics 4, que pode ser carregado pelo Google Tag Manager. Até você permitir, ele recebe apenas pings sem cookies e sem identificador.',
        marketing:
          'Permitiriam que parceiros mostrassem anúncios relevantes para você. Este site não mostra nenhum e, por ora, não cria nenhum desses cookies.',
        personalization:
          'Permitiriam que o site lembrasse mais das suas preferências. Este site, por ora, não cria nenhum desses cookies.',
      },
      listTitle: 'O que armazenamos',
      tableName: 'Nome',
      tablePurpose: 'Finalidade',
      tableDuration: 'Duração',
      tableCategory: 'Categoria',
      items: {
        consent: {
          name: 'devtab-consent',
          purpose: 'Sua escolha nesta página ou no aviso (armazenamento local)',
          duration: 'Até você limpar',
          category: 'Essenciais',
        },
        theme: {
          name: 'devtab-theme',
          purpose: 'O tema que você escolheu no cabeçalho (armazenamento local)',
          duration: 'Até você limpar',
          category: 'Essenciais',
        },
        session: {
          name: 'sb-…-auth-token',
          purpose: 'Mantém você conectado à sua conta',
          duration: 'Até você sair',
          category: 'Essenciais',
        },
        signIn: {
          name: 'devtab-sign-in, devtab-reset, devtab-reset-address',
          purpose: 'Conclui o login ou a definição de uma nova senha a partir do e-mail que enviamos',
          duration: '1 hora',
          category: 'Essenciais',
        },
        checkout: {
          name: 'devtab-checkout',
          purpose: 'Mostra sua chave de licença depois de comprar sem conta',
          duration: '1 dia',
          category: 'Essenciais',
        },
        ga: {
          name: '_ga, _ga_*',
          purpose:
            'Google Analytics 4 (também pelo Google Tag Manager): distingue as visitas, apenas quando você permite a análise',
          duration: '2 anos',
          category: 'Análise',
        },
      },
      manageTitle: 'Sua escolha',
      manageText:
        'Altere o que você permite a qualquer momento aqui. Você também pode apagar cookies e dados armazenados nas configurações do seu navegador.',
      manageNone: 'Este site não usa análise nem publicidade: não há nada para escolher.',
      manageNoScript: 'Escolher exige JavaScript, que está desativado neste navegador.',
      contactTitle: 'Dúvidas',
      contactText: 'Se você tiver uma dúvida sobre os cookies deste site, escreva para nós.',
    },
  },
  legal: {
    label: 'Aspectos legais',
    related: 'Leia também',
  },
  consent: {
    label: 'Configurações de cookies',
    title: 'Configurações de cookies',
    text: 'Usamos cookies para ver como o site é usado e melhorá-lo. Escolha quais permitir.',
    acceptAll: 'Aceitar todos',
    rejectAll: 'Rejeitar todos',
    customise: 'Personalizar',
    save: 'Salvar minha escolha',
    saved: 'Sua escolha foi salva.',
    policy: 'Política de cookies',
    settings: 'Configurações de cookies',
    alwaysActive: 'Sempre ativos',
    categories: {
      essential: { name: 'Essenciais', description: 'Necessários para o site funcionar. Não podem ser desativados.' },
      analytics: { name: 'Análise', description: 'Ajudam a ver como os visitantes usam o site.' },
      marketing: { name: 'Marketing', description: 'Seriam usados para anúncios relevantes. Nenhum por ora.' },
      personalization: {
        name: 'Personalização',
        description: 'Lembrariam mais das suas preferências. Nenhum por ora.',
      },
    },
  },
  // Working translation (landing-copy), awaiting the owner.
  landing: {
    nav: {
      label: 'Principal',
      menu: 'Menu',
      features: 'Recursos',
      how: 'Como funciona',
      review: 'Revisão',
      pro: 'Pro',
      getExtension: 'Adicionar ao Chrome',
    },
    hero: {
      badge: 'Extensão do Chrome',
      badgeNote: 'prévia inicial',
      title1: 'Ferramentas para desenvolvedores',
      title2: 'em cada nova guia,',
      title3: 'e também offline.',
      sub: 'JSON, JWT, Base64, hashes, expressões regulares, diffs e mais 38 ferramentas abrem junto com a guia. Compare código em um editor de verdade e revise as alterações que seus agentes de programação fizeram nos seus repositórios locais.',
      ctaPrimary: 'Adicionar ao Chrome',
      ctaSecondary: 'Ver as ferramentas',
      imageAlt: 'O terminal em uma guia do Chrome, com a ferramenta JWT aberta por cima',
      stats: [
        { value: '44', label: 'ferramentas' },
        { value: '6', label: 'idiomas' },
        { value: '0', label: 'servidores necessários' },
      ],
    },
    // English placeholder, to be translated.
    soon: 'Soon in the Chrome Web Store',
    tools: {
      label: 'Na extensão',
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
      eyebrow: 'Recursos',
      title1: 'Tudo o que um desenvolvedor procura,',
      title2: 'a uma guia de distância.',
      body: 'O DevTab.Dev substitui a página de nova guia por um espaço de trabalho para desenvolvedores: ferramentas offline, um editor para comparar código, seus projetos locais e um terminal.',
      items: [
        {
          label: 'Offline',
          title: 'Funciona sem rede',
          body: 'Cada ferramenta roda no navegador. Nada do que você digita, cola ou abre é enviado para lugar nenhum.',
        },
        {
          label: 'Revisão',
          title: 'Veja o que seus agentes alteraram',
          body: 'Com o app complementar no macOS ou no Linux: as alterações nos seus repositórios, os commits, as branches e o histórico de cada arquivo.',
        },
        {
          label: 'Rápido',
          title: 'Abre junto com a guia',
          body: 'Cole um texto na nova guia e o DevTab.Dev abre a ferramenta certa. Ou procure uma ferramenta e pressione Enter.',
        },
        {
          label: 'Privado',
          title: 'Sem necessidade de conta',
          body: 'Todas as 44 ferramentas são gratuitas e completas, sem conta. O Pro adiciona histórico, opções salvas e mais.',
        },
      ],
    },
    how: {
      eyebrow: 'Como funciona',
      title1: 'Três passos',
      titleEm: 'para um fluxo de trabalho',
      title2: 'mais tranquilo.',
      body: 'Instale, abra uma nova guia e conecte o app complementar quando quiser também os seus projetos.',
      steps: [
        {
          title: 'Instale a extensão',
          body: 'Adicione-a pela Chrome Web Store. Ela não pede acesso aos sites que você visita.',
          imageAlt: 'A nova guia após a instalação: busque uma ferramenta ou cole um texto',
        },
        {
          title: 'Abra uma nova guia',
          body: 'As ferramentas já estão lá. Procure uma, ou cole um texto e deixe o DevTab.Dev escolher a ferramenta.',
          imageAlt: 'As ferramentas em uma nova guia',
        },
        {
          title: 'Revise antes de fazer commit',
          body: 'Instale o app complementar no macOS ou no Linux e veja as alterações nos seus repositórios locais antes de fazer commit.',
          imageAlt: 'Revisão das alterações de um projeto antes do commit',
        },
      ],
    },
    review: {
      eyebrow: 'Revisão',
      title1: 'Cada alteração do agente,',
      title2: 'antes de você fazer commit.',
      body: 'Projetos mostra seus repositórios git locais no navegador: os arquivos, o que mudou, os commits, as branches e o histórico. O app complementar os lê no seu computador; nada sai dele.',
      points: [
        'Diffs lado a lado e em linha em um editor de verdade',
        'Faça commit, pull e troque de branch pelo navegador',
        'Git log, blame e o histórico de quaisquer linhas',
      ],
      imageAlt: 'Duas versões de um arquivo lado a lado',
    },
    companion: {
      eyebrow: 'App complementar',
      title1: 'Seus projetos e um terminal,',
      title2: 'do seu computador.',
      body: 'O app complementar é um programa gratuito que dá à extensão seus repositórios locais e um terminal. Ele roda no seu computador e não abre nenhuma porta de rede.',
      preview: 'prévia',
      download: 'Baixar para {system}, {processor}',
      install: 'Como instalar',
      checksums: 'Somas de verificação',
      version: 'Versão {version}',
    },
    plans: {
      eyebrow: 'Planos',
      title1: 'Grátis para começar,',
      title2: 'Pro quando você precisar de mais.',
      body: 'Todas as ferramentas continuam gratuitas e completas. O Pro lembra do seu trabalho e poupa passos. Os preços estão na página de planos.',
      freeName: 'Free',
      freeNote: 'Todas as ferramentas, sem limite de tempo',
      freeFeatures: [
        'Todas as 44 ferramentas, cada função completa',
        'Compare código lado a lado',
        'Sem necessidade de conta',
      ],
      proName: 'Pro',
      proBadge: 'Teste grátis',
      proNote: 'Seu trabalho lembrado',
      proFeatures: [
        'Histórico das ferramentas e opções salvas',
        'Perfis de editor para cada projeto',
        'Sessões de terminal que continuam rodando',
      ],
      cta: 'Ver os planos',
    },
    cta: {
      eyebrow: 'Comece agora',
      title1: 'Faça a nova guia',
      titleEm: 'trabalhar',
      title2: 'para você.',
      body: 'Adicione o DevTab.Dev ao Chrome e abra uma nova guia.',
      // English placeholder, to be translated.
      soonBody: 'DevTab.Dev is on its way to the Chrome Web Store.',
      button: 'Adicionar ao Chrome',
      note: 'Grátis, sem necessidade de conta',
    },
    footer: {
      tagline: 'Ferramentas para desenvolvedores em cada nova guia.',
      status: 'Todas as ferramentas funcionam offline',
      product: 'Produto',
      account: 'Conta',
      openSource: 'Código aberto',
      repoExtension: 'Extensão',
      companion: 'Baixar o app complementar',
      repoCompanion: 'App complementar',
      repoWebsite: 'Site',
      licence: 'FCL-1.0-ALv2',
      rights: '© 2026 DevTab.Dev. Todos os direitos reservados.',
    },
  },
  tools: {
    draft: 'Rascunho',
    draftNote: 'Esta página é um rascunho: o texto aguarda aprovação e pode mudar.',
    settingsTable: {
      setting: 'Configuração',
      does: 'O que faz',
      values: 'Valores',
      default: 'Padrão',
    },
    on: 'Ativado',
    off: 'Desativado',
    machineDefault: 'Como no seu computador',
    range: 'de {min} a {max}',
    textUpTo: 'Texto, até {max} caracteres',
    listUpTo: 'Uma lista de até {max}',
    limits: {
      MAX_INPUT: 'Entrada: até {value} caracteres.',
      LIVE_INPUT: 'Resultado a cada alteração: até {value} caracteres.',
      MAX_DEPTH: 'Aninhamento: até {value} níveis.',
      MAX_TOKEN: 'Token: até {value} caracteres.',
      LIVE_CHARS: 'Resultado a cada alteração: até {value} caracteres.',
      LIVE_INPUT_CHARS: 'Resultado a cada alteração: até {value} caracteres.',
      LIVE_BYTES: 'Resultado a cada alteração: até {value} bytes.',
      LIVE_ENTRIES: 'Resultado a cada alteração: uma lista de até {value} entradas.',
      LIVE_TOTAL: 'Gerado a cada alteração: até {value} caracteres no total.',
      MAX_INPUT_CHARS: 'Entrada: até {value} caracteres.',
      MAX_INPUT_BYTES: 'Entrada: até {value} bytes.',
      MAX_TEXT: 'Texto: até {value} caracteres.',
      MAX_TEXT_INPUT: 'Entrada de texto: até {value} caracteres.',
      MAX_HEX_INPUT: 'Entrada hex: até {value} caracteres.',
      MAX_PARSE_INPUT: 'Endereço a analisar: até {value} caracteres.',
      MAX_DOCUMENT: 'Documento: até {value} caracteres.',
      MAX_SCHEMA: 'Esquema: até {value} caracteres.',
      MAX_QUERY: 'Consulta: até {value} caracteres.',
      MAX_PATTERN: 'Padrão: até {value} caracteres.',
      MAX_NAME: 'Nome: até {value} caracteres.',
      MAX_FIELD: 'Bloco, endereço ou intervalo: até {value} caracteres.',
      MAX_LIST_CHARS: 'Lista: até {value} caracteres.',
      MAX_HASH_CHARS: 'Hash a verificar: até {value} caracteres.',
      MAX_RESULT: 'Resultado de uma substituição: até {value} caracteres.',
      MAX_COPY: 'Cópia de todos os valores ou de todos os caminhos: até {value} caracteres.',
      MAX_VISIBLE: 'Texto visível: os primeiros {value} caracteres.',
      MAX_FILE_BYTES: 'Arquivo: até {value} bytes.',
      MAX_TEXT_BYTES: 'Arquivo de texto: até {value} bytes.',
      MAX_IMAGE_BYTES: 'Arquivo de imagem: até {value} bytes.',
      MAX_SVG_BYTES: 'Arquivo SVG: até {value} bytes.',
      MAX_OUTPUT: 'Saída: até {value} bytes.',
      MAX_KEPT_INPUT: 'Histórico: uma entrada de até {value} bytes é mantida.',
      MAX_PASSWORD_BYTES: 'Senha: até {value} bytes.',
      MAX_SALT_BYTES: 'Salt: até {value} bytes.',
      MAX_SECRET_BYTES: 'Segredo: até {value} bytes.',
      MAX_SHOWN_BYTES: 'Bytes mostrados em uma linha: até {value}; a cópia leva todos.',
      MAX_NESTING: 'Aninhamento: até {value} níveis.',
      MAX_PREVIEW_PIXELS: 'Prévia: uma imagem de até {value} pixels.',
      MAX_SOURCE_PIXELS: 'Imagem de origem: até {value} pixels.',
      MAX_OUTPUT_PIXELS: 'Imagem de resultado: até {value} pixels.',
      MAX_SIDE: 'Imagem a ler: o lado mais longo é reduzido para {value} pixels.',
      MAX_PNG_SIDE: 'PNG: até {value} pixels por lado.',
      MAX_FILES: 'Arquivos de uma vez: até {value}.',
      MAX_ZONES: 'Fusos horários na lista: até {value}.',
      MAX_ROWS: 'Tabela: até {value} linhas mostradas.',
      MAX_TABLE_ROWS: 'Tabela: até {value} linhas mostradas.',
      MAX_PARAM_ROWS: 'Parâmetros de consulta mostrados: até {value}.',
      MAX_COPY_ROWS: 'Cópia de uma divisão inteira: até {value} sub-redes.',
      MAX_NODES: 'Valores selecionados em uma etapa de uma consulta: até {value}.',
      MAX_REFERENCED: 'Esquemas referenciados: até {value}.',
      MAX_VIOLATIONS: 'Violações encontradas: até {value}.',
      MAX_ENUM: 'Um enum: até {value} valores diferentes.',
      MAX_KEYS: 'Chaves lidas de uma vez: até {value}.',
      MAX_RSA_BITS: 'Chave RSA: até {value} bits.',
      MAX_WORDS: 'Palavras: até {value}.',
      MAX_SENTENCES: 'Frases: até {value}.',
      MAX_PARAGRAPHS: 'Parágrafos: até {value}.',
      MAX_DIGITS: 'Dígitos em um campo: até {value}.',
      MIN_RADIX: 'Menor base: {value}.',
      MAX_RADIX: 'Maior base: {value}.',
      WORD_LIST_SIZE: 'Lista de palavras: {value} palavras.',
      MAX_MATCHES: 'Correspondências encontradas: até {value}.',
      MAX_ENTRIES: 'Lista: até {value} entradas.',
      MAX_COUNT: 'Identificadores de uma vez: até {value}.',
      MAX_CERTIFICATES: 'Certificados em uma entrada: até {value}.',
      MAX_BLOCKS: 'Blocos PEM examinados em um texto: até {value}.',
      TIMEOUT_MS: 'Tempo de execução: até {value} ms.',
      LONG_TIMEOUT_MS: 'Tempo de execução quando deixado rodar por mais tempo: até {value} ms.',
      SETTLE_MS: 'Um texto maior é processado {value} ms após a última alteração.',
      'LIMITS.maxLines': 'Texto: até {value} linhas.',
      'LIMITS.maxChars': 'Texto: até {value} caracteres.',
      'LIMITS.liveLines': 'Resultado a cada alteração: até {value} linhas.',
      'LIMITS.liveChars': 'Resultado a cada alteração: até {value} caracteres.',
    },
    offline: 'A ferramenta funciona offline. Nada do que você digita, cola ou abre é enviado para lugar nenhum.',
    historyKeeps: 'Com o Pro, o histórico guarda: {records}',
    historyNever: 'Ele nunca guarda: {never}',
    newTab: 'Cole no campo de uma nova guia: quando o DevTab.Dev reconhece o texto, ele abre esta ferramenta.',
    shortcut: 'Atalho de teclado: {keys}.',
    checked: 'Verificado com o DevTab.Dev {version}.',
    video: 'Vídeo: {title}, {seconds} s, sem som.',
    videoPending: 'O vídeo desta ferramenta está sendo feito. As etapas abaixo dizem o que ele vai mostrar.',
    subtitles: 'Legendas',
    play: 'Reproduzir o vídeo',
    shot: 'Imagem de uma etapa: {title}.',
    shotPending: 'A imagem desta etapa está sendo feita.',
    /** The breadcrumb of a tool page and of the list of tools: its label for screen readers, the first step. */
    crumbs: {
      label: 'Trilha de navegação',
      home: 'Início',
    },
    /** The tools' categories (packages/tools/docs/links.yaml of the extension), by id, in the list's order. */
    categories: {
      formatting: 'Formatação e validação',
      encoding: 'Codificação',
      converters: 'Conversores',
      security: 'Segurança e criptografia',
      text: 'Texto',
      web: 'Web',
      'time-numbers': 'Tempo e números',
      generators: 'Geradores',
    },
    /** A tool page's foot: its category in the list of tools, and the whole list. */
    inCategory: 'Categoria: {category}',
    allTools: 'Todas as ferramentas',
    /** /tools/: the tool pages by category. */
    index: {
      crumb: 'Ferramentas',
      title: 'Ferramentas para desenvolvedores',
      description:
        'Ferramentas do DevTab.Dev, extensão do Chrome para desenvolvedores, por categoria: formatação, codificação, conversores, cripto, texto, web, tempo e geradores.',
      heading: 'Ferramentas',
      lead: 'Cada ferramenta que tem página própria, por categoria: o que faz, suas configurações e seus limites, lidos do código dela.',
    },
  },
  /**
   * The documentation (/docs/, /support/; src/lib/docs/): the header's and the footer's link, the sidebar's name,
   * the pages' crumb and their previous and next links. The pages themselves are written in English only for now.
   */
  docs: {
    // Working translation of the English, awaiting the owner.
    nav: 'Documentação',
    label: 'Documentação',
    menu: 'Páginas da documentação',
    previous: 'Anterior',
    next: 'Próxima',
    support: 'Suporte',
    help: 'Ajuda',
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'Não há página neste endereço.',
    heading: 'Página não encontrada',
    message: 'Não há página neste endereço.',
    home: 'Ir para a página inicial',
    tools: 'Todas as ferramentas',
  },
} satisfies Messages;
