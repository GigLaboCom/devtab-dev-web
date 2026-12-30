/**
 * Brazilian Portuguese. Keys are English's (`messages/en.ts`), the strings
 * are Brazilian Portuguese. A working translation of the working English
 * texts (docs/localisation.md, "Texts awaiting the owner"): translated again once the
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
    codeFont: {
      label: 'Fonte e tamanho do código',
      font: 'Fonte do código',
      size: 'Tamanho do código',
      sizeValue: '{size} px',
      smaller: 'Código menor',
      larger: 'Código maior',
      reset: 'Restaurar padrão',
    },
    zoom: { open: 'Abrir em tamanho original', openClip: 'Abrir maior', close: 'Fechar', loading: 'Carregando' },
    /** The store button that names the visitor's browser, the bands and the reminder (src/components/GetExtension.astro). */
    get: {
      addTo: 'Adicionar ao {browser}',
      forChrome: 'Baixar para o Chrome',
      notIn:
        'Ainda não está no {browser}. Funciona no Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera e Vivaldi no computador.',
      phone: 'Enviar o link para mim',
      phoneNote:
        'O DevTab.Dev é para o computador: Chrome, <!-- firefox -->Firefox, <!-- /firefox -->Edge, Brave, Opera ou Vivaldi.',
      copied: 'Link copiado',
      edgeNote: 'Da Chrome Web Store: o Edge pergunta uma vez se você permite extensões de outras lojas.',
      browserToo: 'O DevTab.Dev também funciona no {browser}',
      firefoxLink: 'Usa o Firefox? Como o DevTab.Dev funciona nele',
      close: 'Fechar',
      features: {
        title: '40+ ferramentas, abertas em cada nova guia.',
        body: 'Grátis e completas, sem conta, e funcionam offline.',
      },
      review: {
        title: 'Veja o que seu agente mudou, antes de fazer o commit.',
        body: 'Grátis, sem conta. O app complementar para macOS e Linux abre seus projetos.',
      },
      toolCard: {
        title: 'Esta ferramenta em cada nova guia',
        body: 'Offline, com 40+ outras ferramentas. Grátis.',
      },
      clip: {
        open: 'O que é o DevTab.Dev? Veja um vídeo curto',
        caption: 'Seu shell, a revisão do que seu agente mudou e 40+ ferramentas, em cada nova guia.',
        label: 'DevTab.Dev em ação, sem som: o terminal, a revisão de mudanças, as ferramentas',
      },
      toolBand: {
        title: 'Esta ferramenta, em cada nova guia.',
        body: 'A mesma ferramenta e 40+ outras, offline, no DevTab.Dev. Grátis, sem conta.',
      },
      toast: {
        title: 'Gostou do que viu?',
        body: 'Todas as ferramentas em cada nova guia, offline. Grátis, sem conta.',
      },
      toolToast: {
        title: 'Você usa esta ferramenta todo dia?',
        body: 'Tenha-a em cada nova guia, offline, com 40+ outras. Grátis, sem conta.',
      },
    },
  },
  pages: {
    home: {
      title: 'Projetos, Git e um terminal no navegador',
      description:
        'Um terminal, projetos Git e 40+ ferramentas offline numa guia do navegador. O terminal e os projetos usam o app complementar gratuito.',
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
      keyNote:
        'Você sempre pode digitar sua chave de licença na extensão.<!-- firefox --> No Firefox, esse é o único jeito: lá este site não consegue se comunicar com a extensão.<!-- /firefox -->',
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
      connectNote:
        'Conecte a extensão deste navegador à sua conta; assim ela não precisa de chave.<!-- firefox --> No Firefox, em vez disso, digite a chave na extensão.<!-- /firefox -->',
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
      nextPlan: '{name} começa em {date}.',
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
    /**
     * After the extension is removed, /uninstalled/: the page Chrome opens
     * then (the extension's `runtime.setUninstallURL`, nothing in the
     * address). A short thanks, where to report a problem, the way back to
     * the store. No form; not indexed. Working text.
     */
    uninstalled: {
      title: 'O DevTab.Dev foi removido',
      description:
        'O DevTab.Dev foi removido do seu navegador. Relate o que não funcionou ou adicione a extensão de volta pela loja.',
      heading: 'O DevTab.Dev foi removido',
      thanks: 'Obrigado por ter testado.',
      problem: 'Algo não funcionou? {link}.',
      problemLink: 'Relate um problema no GitHub',
      back: 'Mudou de ideia? <!-- until-firefox -->{link}<!-- /until-firefox --><!-- firefox -->Adicione o DevTab.Dev de volta pela {link}, pelo {edge} ou pelo {firefox}<!-- /firefox -->.',
      backLink:
        '<!-- until-firefox -->Adicione o DevTab.Dev de volta pela Chrome Web Store<!-- /until-firefox --><!-- firefox -->Chrome Web Store<!-- /firefox -->',
      backEdge: 'Microsoft Edge Add-ons',
      backFirefox: 'Firefox Add-ons',
      companion: 'Instalou também o app complementar? Ele continua no seu computador: {link}.',
      companionLink: 'veja como removê-lo',
      /**
       * The form after removal (src/components/UninstallFeedback.astro), shown when the deployment has a Turnstile
       * site key: each question and answer by its id in config/uninstall-feedback.json, whose English words the
       * English ones equal (tests/uninstall-feedback.test.ts). Draft texts, awaiting the owner.
       */
      form: {
        heading: 'Conte por que você o removeu',
        intro:
          'Todas as perguntas são opcionais: responda pelo menos uma ou escreva um comentário. Isso nos ajuda a corrigir o que não funcionou.',
        several: 'Você pode escolher mais de uma.',
        notChosen: 'Não escolhido',
        questions: {
          reasons: {
            question: 'Por que você removeu o DevTab.Dev?',
            answers: {
              not_working: 'Não funcionou',
              companion: 'Configurar o app complementar foi difícil demais',
              terminal: 'O terminal não funcionou para mim',
              projects: 'Os projetos não funcionaram para mim',
              missing_feature: 'Falta um recurso de que preciso',
              other_tool: 'Uso outra ferramenta',
              not_needed: 'Não preciso mais dele',
              other: 'Outro motivo',
            },
          },
          stage: {
            question: 'Em que ponto parou de funcionar para você?',
            answers: {
              install: 'Na instalação da extensão',
              start_page: 'Na página de nova guia',
              tools: 'Nas ferramentas',
              companion: 'Na instalação ou conexão do app complementar',
              projects: 'Ao abrir meus projetos',
              terminal: 'No terminal',
              pro: 'Na compra ou ativação do Pro',
              none: 'Não parou de funcionar',
            },
          },
          usage: {
            question: 'Por quanto tempo você o usou?',
            answers: {
              under_day: 'Menos de um dia',
              days: 'Alguns dias',
              weeks: 'Algumas semanas',
              months: 'Meses',
            },
          },
          comeback: {
            question: 'O que faria você voltar?',
            answers: {
              easier_setup: 'Uma configuração mais fácil',
              fixes: 'Uma correção do que não funcionou',
              missing_feature: 'O recurso que me falta',
              lower_price: 'Um preço menor para o Pro',
              better_docs: 'Uma documentação mais clara',
              nothing: 'Nada, já terminei com ele',
            },
          },
        },
        comment: 'Quer nos contar mais alguma coisa?',
        commentNote: 'Até {max} caracteres.',
        email: 'Endereço de e-mail (só se você quiser resposta)',
        emailNote: 'Só para responder a você: ele não entra em nenhuma lista de e-mails.',
        privacy:
          'Suas respostas, o idioma da página, a versão da extensão<!-- until-firefox -->, <!-- /until-firefox --><!-- firefox --> e <!-- /firefox -->seu sistema operacional<!-- firefox --> (não no Firefox)<!-- /firefox -->, seu navegador e seu endereço IP vão por e-mail para as pessoas que fazem o DevTab.Dev, e o Cloudflare Turnstile verifica que você não é um robô. {link}.',
        privacyLink: 'Política de privacidade',
        noScript:
          'Enviar este formulário requer JavaScript, que está desativado neste navegador: ele verifica que você não é um robô. Você ainda pode relatar um problema no GitHub.',
        send: 'Enviar',
        sending: 'Enviando…',
        sent: 'Obrigado: suas respostas foram enviadas.',
        errorNoAnswer: 'Responda pelo menos uma pergunta ou escreva um comentário.',
        errorWait: 'Aguarde o fim da verificação de que você não é um robô e envie de novo.',
        errorWidget:
          'A verificação de que você não é um robô não carregou, então o formulário não pode ser enviado. Você ainda pode relatar um problema no GitHub.',
        errorInvalid: 'Algo no formulário não está certo: confira o endereço de e-mail.',
        errorVerification: 'A verificação de que você não é um robô falhou. Tente de novo.',
        errorRate: 'Tentativas demais. Aguarde um minuto e tente de novo.',
        errorUnavailable: 'O envio não está disponível agora. Tente mais tarde.',
        errorMail: 'Não foi possível enviar suas respostas agora. Tente de novo em alguns minutos.',
        errorNetwork: 'Não foi possível contatar o servidor. Verifique sua conexão e tente de novo.',
      },
    },
    terms: {
      title: 'Termos de uso',
      description:
        'Os termos de uso da extensão DevTab.Dev, do seu app complementar e deste site: planos, teste, licenças, cancelamento, reembolsos e responsabilidade.',
      heading: 'Termos de uso',
      updated: 'Última atualização: 30 de dezembro de 2026',
      intro:
        'Boas-vindas ao DevTab.Dev, fornecido por {operator}. Ao instalar ou usar a extensão DevTab.Dev <!-- until-firefox -->para Chrome<!-- /until-firefox --><!-- firefox -->para Chrome, Edge ou Firefox<!-- /firefox -->, o app complementar dela ou este site, você concorda com estes termos. Se não concordar, não os use.',
      sections: [
        {
          heading: 'O que é o DevTab.Dev',
          paragraphs: [
            'O DevTab.Dev é <!-- until-firefox -->uma extensão do Chrome<!-- /until-firefox --><!-- firefox -->uma extensão para Chrome, Edge e Firefox<!-- /firefox --> com:',
          ],
          items: [
            'ferramentas para desenvolvedores na página de nova guia, que funcionam offline, no seu navegador;',

            'um app complementar opcional no seu computador, que dá à extensão seus repositórios locais (arquivos, alterações, commits) e um terminal;',

            'Pro, um plano pago que dá memória às ferramentas (o histórico delas, as opções salvas) e mais; a página de planos mostra tudo.',
          ],
        },
        {
          heading: 'Planos e preços',
          paragraphs: [
            'Todas as ferramentas são gratuitas e funcionam por completo, sem conta. O Pro é uma assinatura paga mensal ou anualmente, ou Vitalício: pago uma única vez, sem renovação e sem data de término. Onde há planos para equipes, eles são pagos por membro.',

            'Os preços da página de planos não incluem impostos. O pagamento acrescenta o imposto que se aplica a você e mostra o total antes de você pagar.',
            'Você pode mudar de plano na sua conta. A mudança de mensal para anual, ou para Vitalício, vale na hora: você paga o novo preço menos a parte não usada do período que já pagou, e o Vitalício encerra a assinatura. A mudança de anual para mensal vale quando o ano pago terminar, sem reembolso.',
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
            'A extensão não precisa de conta. O teste gratuito e o gerenciamento do Pro precisam de uma neste site. Onde isso é oferecido, você pode comprar sem entrar: a licença vai para a conta do e-mail com que você paga e, se não houver uma, abrimos uma e enviamos a você um link por e-mail.',
            'Mantenha seus dados de acesso só para você: você é responsável pelo que for feito com a sua conta. Podemos suspender ou encerrar uma conta que viole estes termos.',
          ],
          items: [],
        },
        {
          heading: 'Chaves de licença',
          paragraphs: [
            'Uma compra dá a você uma chave de licença que ativa o Pro na extensão. Uma licença funciona em um número limitado de navegadores ao mesmo tempo; desativar o Pro em um deles, na extensão, libera a vaga dele.',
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
            'O Pro é vendido pelo Link, um serviço da Stripe, como o pagamento mostra antes de você pagar. Os termos do Link se aplicam à venda, aos recibos e ao suporte de pagamentos, e o extrato do seu banco pode citar o Link. Nunca vemos nem guardamos os dados do seu cartão.',
          ],
          items: [],
        },
        {
          heading: 'Renovação e cancelamento',
          paragraphs: [
            'Uma assinatura renova no fim de cada período até você cancelá-la. Você pode cancelar a qualquer momento na sua conta; o Pro continua ativo até o fim do período que você pagou. O Vitalício não renova: não há nada a cancelar.',
            'Quando o Pro termina, nada do que você salvou na extensão é apagado.',
          ],
          items: [],
        },
        {
          heading: 'Reembolsos',
          paragraphs: [
            'Se você é consumidor na UE, a lei pode dar a você 14 dias para desistir de uma compra; estes termos não tiram esse direito, e não pedimos que você abra mão dele no pagamento. Fora isso, um período já iniciado não é reembolsado.',

            'Se o Pro não funcionar como descrito, escreva para {email} e vamos corrigir ou reembolsar você. Você também pode perguntar ao Link, que fez a venda, sobre um pagamento; em alguns casos o próprio Link reembolsa.',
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
      updated: 'Última atualização: 30 de dezembro de 2026',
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

            'Planos Pro. Na versão gratuita, a extensão baixa a lista de planos Pro do nosso servidor apenas quando você clica em Ver os planos ou Tentar novamente; com o Pro, ela também atualiza a lista ao abrir as Configurações, se a lista tiver mais de um dia. A requisição cita no máximo o idioma em que a extensão é exibida, e nada mais sobre você ou sobre o que você faz nas ferramentas; seu navegador acrescenta só o que acrescenta a qualquer requisição (seu endereço IP e o nome e a versão do navegador).',

            'Licença do Pro. Ao ativar o Pro, a extensão envia ao nosso servidor de licenças a chave de licença que você inseriu e um número aleatório que ela cria para esta instalação, para confirmar a compra.<!-- firefox --> O Firefox pergunta a você antes que a extensão possa enviá-los.<!-- /firefox --> Depois disso, cerca de uma vez por semana enquanto você usa a extensão, ela envia apenas o número da licença, o número dessa instalação e um segredo aleatório emitido para ela; a resposta diz se o Pro ainda está ativo ou, quando uma licença terminou, indica a que a substituiu na sua conta. Ela também baixa as chaves públicas com que confere essas respostas. Nunca envia nada do que você digita, cola ou abre nas ferramentas, nem suas configurações ou seu histórico. Desativar o Pro nas Configurações remove a licença deste navegador e libera a instalação no servidor.',
            'Conexão a partir deste site. Só páginas deste site podem falar com a extensão<!-- firefox -->, e não no Firefox: lá você mesmo digita a chave de licença na extensão. Nos outros navegadores, quando<!-- /firefox --><!-- until-firefox -->. Quando<!-- /until-firefox --> você está conectado e conecta o Pro daqui, a página pergunta à extensão o número da instalação e se o Pro está ativo, e entrega a ela a ativação que criou para sua conta; após uma compra sem conta, entrega a chave de licença que acabou de mostrar a você.',
            'Rascunhos. Os arquivos de rascunho ficam no armazenamento da extensão, no seu dispositivo. Com o app complementar conectado, também ficam como arquivos na pasta dele no seu computador, a menos que você desative isso nas Configurações. Se você ativar neles a sincronização do Chrome, o Chrome os copia pela sua conta do Google para os seus outros computadores; essa cópia é entre você e o Google, e nós não a recebemos. No Microsoft Edge, quem os copia é a sincronização do próprio Edge, pela sua conta da Microsoft; essa cópia é entre você e a Microsoft.<!-- firefox --> No Firefox, quem os copia é a sincronização do Firefox, pela sua conta Mozilla; essa cópia é entre você e a Mozilla.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'Para que servem as permissões da extensão',
          paragraphs: [
            'Cada permissão é usada apenas para o recurso citado aqui. As opcionais só são pedidas quando você ativa esse recurso e podem ser removidas depois; o que elas leem nunca é enviado a nós nem a ninguém.',
          ],
          items: [
            'storage: guarda suas configurações e seu trabalho na extensão, no seu dispositivo; com a sincronização do próprio navegador (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->), apenas os rascunhos, e só se você ativar;',
            'search: envia uma pesquisa que você digita na nova guia ao mecanismo de busca escolhido no <!-- until-firefox -->Chrome<!-- /until-firefox --><!-- firefox -->seu navegador<!-- /firefox -->;',
            'topSites e favicon (opcionais): os blocos de Mais visitados e os ícones dos sites<!-- firefox -->; o Firefox não tem a permissão favicon, e lá os blocos mostram letras<!-- /firefox -->;',
            'history (opcional): os blocos de Abertos recentemente; a extensão nunca altera seu histórico;',
            'sessions e tabs (opcionais): os blocos de Fechados recentemente, só deste dispositivo;',
            'tabs (opcional) também mostra os títulos e os endereços das suas guias abertas quando você cria um projeto a partir delas e clica no botão que as mostra; só as que você escolhe são guardadas, no seu dispositivo;',
            'tabGroups (opcional): mantém as guias de cada projeto em um grupo de guias com o nome e a cor dele, e cria um projeto a partir de um grupo; para isso a extensão lê os nomes e as cores dos grupos;',
            'activeTab (opcional): salva em um projeto a guia em que você está; a extensão lê o endereço e o título apenas da guia em que você clicou no botão dela na barra de ferramentas, e os guarda só se você escolher ou criar um projeto;',

            'nativeMessaging (opcional): conversar com o app complementar no seu computador, para seus projetos e o terminal; pedida quando você o conecta;',
            '<!-- firefox -->acesso a devtab.dev (opcional, no Firefox): enviar sua licença ao nosso servidor de licenças quando você ativa o Pro;<!-- /firefox -->',
            'substituir a página de nova guia: a extensão mostra a página inicial dela em cada nova guia.',
          ],
        },
        {
          heading:
            'Chrome Web Store: Limited Use (uso limitado)<!-- firefox -->. Firefox Add-ons: coleta de dados<!-- /firefox -->',
          paragraphs: [
            'O uso das informações recebidas pelas permissões da extensão segue a Chrome Web Store User Data Policy, incluindo os requisitos de Limited Use. Usamos essas informações apenas para oferecer os recursos descritos acima; não as vendemos, não as transferimos a terceiros, exceto quando necessário para esses recursos, por segurança ou por exigência legal, não as usamos para publicidade nem para avaliar crédito ou para empréstimos. Nenhuma pessoa as lê.',
            '<!-- firefox -->A versão para Firefox declara à Mozilla que não exige nenhum dado sobre você. O único tipo que ela pode enviar é o que a Mozilla chama de informações de autenticação: sua licença do Pro, e somente se você ativar o Pro e permitir quando o Firefox perguntar.<!-- /firefox -->',
          ],
          items: [],
        },
        {
          heading: 'O app complementar',
          paragraphs: [
            'O app complementar roda no seu computador e conversa apenas com a extensão, pela mensagem nativa <!-- until-firefox -->do Chrome<!-- /until-firefox --><!-- firefox -->do navegador<!-- /firefox -->. Ele não nos envia nada sobre você nem sobre seus projetos: quando você faz push ou fetch, é o seu próprio git que conversa com o seu remoto, como o git sempre faz.',
            'Uma vez por dia, o app complementar pergunta a releases.giglabo.com, ou ao GitHub se aquele não responder, se existe uma versão mais nova do app e, se houver, baixa essa versão. A requisição não leva informações sobre você, seus projetos ou seu computador: nem versão, nem sistema, nem número de instalação, nem cookie, nem token; esses serviços veem o endereço IP do seu computador e o momento da requisição. Você pode desativar isso com devtab update mode off. As versões anteriores à 0.2.0 não perguntam.',
            'Ele abre apenas os repositórios que você adiciona e os arquivos que você mesmo abre com ele, e só altera arquivos onde você permite a gravação. O histórico local dos seus arquivos e as cópias que ele faz antes de uma alteração ficam na pasta dele no seu computador.',
            'O terminal fica desligado até você permitir. Então a extensão pode abrir shells no seu computador: ela repassa o que você digita no terminal e mostra o que os programas imprimem. O app complementar guarda na memória a saída recente de cada sessão para que uma guia fechada possa mostrá-la de novo. Nada disso é enviado a nós.',
          ],
          items: [],
        },
        {
          heading: 'Sua conta neste site',
          paragraphs: [
            'Você só precisa de uma conta para o Pro: para o teste gratuito e para gerenciar uma compra. Se você comprar sem entrar, abrimos uma para o e-mail com que você paga. Dela guardamos:',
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
            'O Pro é vendido pelo Link, um serviço da Stripe, que recebe os pagamentos. Os dados do seu cartão, o endereço de cobrança e o país ficam com a Stripe, nunca conosco. Enviamos à Stripe apenas um número aleatório para o pagamento, o preço que você escolheu, o idioma do pagamento, os endereços para onde levar você de volta ao nosso site e, se você estiver conectado, o e-mail da sua conta. Qualquer outra coisa, você mesmo informa na Stripe.',
            'Do Stripe guardamos o número de cliente que liga sua conta aos seus pagamentos, para que você possa gerenciar a assinatura, e os eventos de pagamento, que trazem seu endereço de e-mail, por 90 dias.',
          ],
          items: [],
        },
        {
          heading: 'Licenças',
          paragraphs: [
            'De cada licença guardamos o número e de quem ela é, os números aleatórios das instalações ativadas com ela, e quando cada uma foi ativada e verificada pela última vez. Não guardamos nada sobre como você usa as ferramentas. As chaves de licença são guardadas apenas como hashes. Nosso servidor de licenças não guarda endereços IP; ele os mantém na memória por alguns minutos para limitar a frequência com que um endereço pode chamá-lo.',
            'Para um teste gratuito, guardamos também um hash do e-mail, do qual o endereço não pode ser lido, para que cada endereço tenha um teste. Ele permanece quando a conta é excluída.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            'Enviamos os e-mails de que você precisa: para entrar ou definir uma senha, depois de uma compra e sobre sua assinatura ou teste. Eles passam pelo nosso serviço de e-mail.',
          ],
          items: [],
        },
        {
          heading: 'Opinião após remover a extensão',
          paragraphs: [
            'Quando você remove a extensão, <!-- until-firefox -->o Chrome<!-- /until-firefox --><!-- firefox -->o navegador<!-- /firefox --> abre uma página deste site. O endereço dela traz o número da versão da extensão e seu sistema operacional (macOS, Windows, Linux ou ChromeOS), e nada mais sobre você ou sua instalação.<!-- firefox --> Vindo do Firefox, ele não traz nenhum dos dois, por isso o formulário dessa página não os envia.<!-- /firefox -->',
            'Nessa página você pode responder a algumas perguntas sobre por que a removeu; todas são opcionais. Se você enviar o formulário, suas respostas, seu comentário, o endereço de e-mail que você pode deixar, o idioma da página, a versão da extensão, seu sistema operacional, o nome e a versão do seu navegador, seu endereço IP e o horário vão por e-mail, pelo nosso serviço de e-mail, para as pessoas que fazem o DevTab.Dev. Nós os usamos apenas para entender o que não funcionou e, se você deixou um endereço, para responder a você; o endereço não entra em nenhuma lista de e-mails.',
            'Antes de o formulário ser enviado, o Cloudflare Turnstile verifica que você não é um robô. Ele roda em um quadro da Cloudflare nessa página, e nosso servidor confirma a resposta dele com a Cloudflare, repassando seu endereço IP.',
            'Não guardamos as respostas no nosso banco de dados: elas existem apenas como os e-mails que a equipe recebe. O registro do nosso servidor guarda apenas um número da solicitação e quantos e-mails foram enviados. Ainda não há prazo definido para guardar esses e-mails; para que o seu seja excluído, escreva para {email}.',
          ],
          items: [],
        },
        {
          heading: 'Análise e cookies',
          paragraphs: [
            'Este site pode usar o Google Analytics 4, que pode ser carregado pelo Google Tag Manager, para contar visitas. Até você permitir a análise, ele recebe apenas pings sem cookies, sem identificador. Visitantes da UE são consultados primeiro; para saber se você é um deles, o site pergunta ao nosso próprio servidor, que responde apenas sim ou não. A política de cookies lista cada cookie e valor armazenado, e nela você pode mudar sua escolha.',
            'Nossa própria contagem de visitas. Sem cookies, este site também conta, no seu próprio servidor, como suas páginas são usadas: qual versão da página inicial foi exibida, até onde uma página foi lida, quais de suas partes foram alcançadas, se o vídeo foi iniciado e qual botão para <!-- until-firefox -->a Chrome Web Store<!-- /until-firefox --><!-- firefox -->uma loja de extensões<!-- /firefox --> foi pressionado. Cada um desses eventos informa apenas isso, a página e o idioma dela, o site de onde veio o link (o nome dele, não o endereço), a campanha indicada no link, o país e se o dispositivo é um celular, um tablet ou um computador. Só a visita à página que se abre depois que você remove a extensão informa também seu sistema operacional, tirado do endereço dessa página<!-- firefox -->, exceto quando você vem do Firefox<!-- /firefox -->. Um evento não traz endereço IP, cookie nem identificador, e não pode ser ligado a você nem às suas outras visitas. Esses eventos ficam nos registros do nosso servidor por 30 dias. Para mostrar a você a mesma versão da página inicial em cada visita, seu navegador guarda qual foi (devtab-hero, no armazenamento local); a campanha do link pelo qual você chegou é guardada até você fechar a aba (devtab-visit, no armazenamento de sessão).',
            'Rascunhos neste site. A página de rascunhos guarda os arquivos de rascunho que você escreve nela no armazenamento do seu navegador para este site, no seu dispositivo; eles nunca são enviados para nós nem para mais ninguém. Essa página não carrega análise nem script de outro site. Exclua-os nela ou limpando os dados deste site no navegador.',
          ],
          items: [],
        },
        {
          heading: 'Por que podemos usar seus dados',
          paragraphs: ['Conforme o RGPD, nos baseamos em:'],
          items: [
            'execução do nosso contrato com você: sua conta, compras, licenças e os e-mails de que elas precisam;',
            'seu consentimento: a análise, que você pode retirar a qualquer momento;',
            'nossos interesses legítimos: manter os serviços seguros, limitar abusos e contar, sem identificadores, como este site é usado;',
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
            'Cloudflare: a verificação de que você não é um robô (Turnstile) no formulário após remover a extensão;',
            'nosso provedor de hospedagem, nosso serviço de e-mail e backups criptografados.',
          ],
        },
        {
          heading: 'Por quanto tempo guardamos',
          paragraphs: [
            'Sua conta e licenças, enquanto você mantiver a conta; eventos de pagamento, 90 dias; registros de compras, pelo tempo que a lei exigir; os e-mails de opinião após remover a extensão, sem prazo definido por enquanto. O que a extensão e o app complementar armazenam fica no seu computador até você apagar.',
          ],
          items: [],
        },
        {
          heading: 'Seus direitos',
          paragraphs: [
            'Você pode pedir a nós uma cópia dos seus dados, corrigi-los ou excluí-los, restringir ou se opor ao uso deles e recebê-los em formato portátil; pode retirar um consentimento a qualquer momento. Para excluir sua conta e os dados dela, escreva para {email} a partir do e-mail da conta: excluímos em até 30 dias, exceto os registros de compras que a lei nos obriga a guardar e o hash que um teste gratuito deixa. O que a extensão e o app complementar guardam no seu computador você mesmo pode excluir, nas configurações deles ou removendo-os. Você também pode reclamar a uma autoridade de proteção de dados.',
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
        codeFont: {
          name: 'devtab-code-font',
          purpose: 'A fonte e o tamanho do código que você escolheu no cabeçalho (armazenamento local)',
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
        hero: {
          name: 'devtab-hero, devtab-visit',
          purpose:
            'Qual versão da página inicial é mostrada a você, para que continue a mesma (armazenamento local), e a campanha do link pelo qual você chegou (armazenamento de sessão); sem identificador, nunca um cookie',
          duration: 'Até você limpar; devtab-visit até você fechar a aba',
          category: 'Análise',
        },
        scratches: {
          name: 'devtab-scratches',
          purpose:
            'Os rascunhos que você guarda na página de rascunhos (IndexedDB); nunca são enviados para lugar nenhum',
          duration: 'Até você excluí-los',
          category: 'Essenciais',
        },
        turnstile: {
          name: 'Cloudflare Turnstile',
          purpose:
            'Verifica que você não é um robô antes do envio do formulário após remover a extensão; roda em um quadro de challenges.cloudflare.com, e este site não define nenhum cookie para ele. O que a Cloudflare guarda nesse quadro segue a política de privacidade da Cloudflare',
          duration: 'Definida pela Cloudflare',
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
    /**
     * The scratches page, /scratches/ (src/pages/[...locale]/scratches/index.astro; docs/pages.md, "Scratches"): the
     * extension's scratches in the page, kept in this browser only. `size`: {size} megabytes, one decimal; `facts`:
     * {count} scratches, {chars} characters, {languages} the editor's languages (their own names). The scratches' own
     * words are the extension's, in the page's language.
     */
    scratches: {
      title: 'Bloco de notas para código no navegador',
      description:
        'Rascunhos rápidos para código e anotações no navegador: realce de sintaxe, salvos ao digitar, download como arquivo. Nada é enviado, sem conta.',
      nav: 'Rascunhos',
      heading: 'Rascunhos',
      lead: 'Arquivos de rascunho para código e anotações, direto nesta página: os mesmos rascunhos da extensão DevTab.Dev, com o editor dela. Crie um em uma linguagem, digite, e ele é salvo conforme você escreve.',
      privacyTitle: 'Eles ficam neste navegador.',
      privacy:
        'Seus rascunhos ficam guardados no armazenamento deste navegador para este site, no seu dispositivo. Eles nunca são enviados para nós nem para mais ninguém, e esta página não carrega análise nem script de outro site. Limpar os dados deste site no navegador os apaga: baixe um rascunho para guardar uma cópia.',
      boxHeading: 'Seus rascunhos',
      open: 'Abrir rascunhos',
      size: 'Abrir um rascunho baixa o editor uma única vez: {size} MB. Seu navegador o guarda para a próxima visita.',
      loading: 'Carregando os rascunhos…',
      failed: 'Os rascunhos não carregaram. A extensão tem os mesmos rascunhos.',
      unsupported:
        'Este navegador não consegue executar o editor: ele precisa de WebAssembly e WebGL 2. A extensão tem os mesmos rascunhos.',
      noScript: 'Os rascunhos precisam de JavaScript, que está desativado neste navegador.',
      howTitle: 'Como funciona',
      how: [
        'Novo rascunho pergunta a linguagem; o rascunho abre na hora, com o nome dela.',
        'Ele se salva sozinho um instante depois que você para de digitar, ao sair dele e com ⌘S ou Ctrl+S.',
        'Na barra dele, você pode renomeá-lo, mudar a linguagem, baixá-lo como arquivo ou excluí-lo.',
        'Abra esta página em uma segunda guia, e ela acompanha as mudanças que você faz na primeira.',
      ],
      factsTitle: 'O que cabe em um rascunho',
      facts:
        'Até {count} rascunhos, de até {chars} caracteres cada. Realce de sintaxe para {languages}; todo o resto é texto simples.',
      extensionTitle: 'Na extensão',
      extension:
        'A extensão tem os mesmos rascunhos em cada nova guia, offline. Com o app complementar, eles também ficam como arquivos no seu computador, e a sincronização do próprio navegador (Chrome, Edge<!-- firefox -->, Firefox<!-- /firefox -->) pode levá-los aos seus outros computadores. Por enquanto, os rascunhos desta página e os da extensão ficam separados.',
      licences: 'Licenças de terceiros do código do editor',
    },
    firefox: {
      title: 'Nova guia no Firefox com terminal e git',
      description:
        'DevTab.Dev para Firefox: terminal, seus projetos git e 40+ ferramentas offline em cada nova guia. Veja como configurar e o que muda do Chrome.',
      nav: 'DevTab.Dev para Firefox',
      heading: 'Uma nova guia para o Firefox com terminal, git e 40+ ferramentas',
      lead: 'O DevTab.Dev transforma a nova guia do Firefox em um espaço de trabalho para desenvolvedores: seu próprio shell, as alterações nos seus projetos git e ferramentas que funcionam offline. Os recursos são os mesmos do Chrome, fora as poucas diferenças abaixo.',
      button: 'Adicionar ao Firefox',
      needs: 'Grátis. Firefox 153 ou mais recente no macOS, Linux ou Windows.',
      setUpTitle: 'Como configurar',
      setUp: [
        {
          title: 'Adicione a extensão',
          body: 'Adicione-a pelo Firefox Add-ons e abra uma nova guia. O Firefox pergunta uma vez se você quer manter a página de nova guia: mantenha. As ferramentas funcionam na hora.',
        },
        {
          title: 'Instale o app complementar para o terminal e os projetos',
          body: 'É um programa gratuito para macOS e Linux, e uma prévia para Windows. Abra o Firefox uma vez antes de instalá-lo. Para o Firefox, precisa ser a versão 0.3.0 ou mais recente: se você tem uma anterior, atualize-a e execute devtab init.',
          link: 'Instalar o app complementar',
        },
        {
          title: 'Conecte-o',
          body: 'Abra Projetos e clique em Conectar o app complementar. O Firefox pergunta uma vez se o DevTab.Dev pode se comunicar com ele. Se você também usa o DevTab.Dev em outro navegador, escolha se o Firefox terá projetos próprios ou os mesmos.',
          link: 'Primeiros passos',
        },
      ],
      haveTitle: 'O que você tem no Firefox',
      have: {
        terminal: {
          title: 'Um terminal',
          body: 'Seu próprio shell em uma guia do Firefox: rode git, npm ou ssh e clique em um caminho na saída para abrir o arquivo.',
          link: 'Como o terminal funciona',
        },
        projects: {
          title: 'Seus projetos git',
          body: 'Abra um repositório do seu computador: leia o diff, faça commit das partes que quiser e veja as branches, o log e o blame.',
          link: 'Como os projetos funcionam',
        },
        compare: {
          title: 'Dois textos lado a lado',
          body: 'Compare dois arquivos ou dois textos em um editor de verdade, com realce de sintaxe, e edite qualquer um dos lados.',
          link: 'Experimentar a comparação aqui',
        },
        tools: {
          title: '40+ ferramentas, offline',
          body: 'Elas rodam dentro do Firefox, então o que você cola fica no seu computador. Entre elas:',
          link: 'Todas as ferramentas',
        },
      },
      differsTitle: 'O que é diferente do Chrome',
      differs: [
        'O Pro é ativado com sua chave de licença. Este site não consegue se comunicar com uma extensão no Firefox, por isso a conexão pela sua conta não é oferecida lá. O Firefox pergunta a você antes que a chave vá para o nosso servidor.',
        'Os rascunhos podem ir para os seus outros computadores com a sincronização do Firefox, se você a ativar: é preciso uma conta Mozilla que sincronize as extensões.',
        'O DevTab.Dev não funciona em janelas privativas.',
        'Quando você cola por um menu ou um botão, o Firefox mostra primeiro o próprio botão “Colar”. O atalho de colar funciona sem ele.',
        'Um arquivo que você abriu do disco em Comparar código é salvo como download. Os arquivos dos seus projetos são salvos no lugar, pelo app complementar.',
        'Os blocos da página inicial mostram letras em vez dos ícones dos sites, e a ferramenta de cores não tem conta-gotas: o Firefox não oferece nenhum dos dois às extensões.',
      ],
      reachTitle: 'Qual Firefox alcança o app complementar',
      reach:
        'As ferramentas, a comparação e os rascunhos funcionam em qualquer Firefox. O terminal e os projetos dependem de onde vem o seu Firefox:',
      reachFrom: 'Seu Firefox',
      reachWorks: 'Terminal e projetos',
      reachRows: [
        {
          from: 'Instalador da Mozilla, no macOS e no Windows',
          works: 'Sim',
        },
        {
          from: 'Um pacote deb ou rpm, no Linux',
          works: 'Sim',
        },
        {
          from: 'O Snap que vem com o Ubuntu',
          works: 'Sim. O Ubuntu pergunta uma vez se o Firefox pode iniciá-lo: escolha Permitir',
        },
        {
          from: 'Flatpak',
          works: 'Não',
        },
        {
          from: 'Microsoft Store',
          works: 'Não. Use o instalador da Mozilla',
        },
      ],
      reachLink: 'Se o Firefox não encontrar o app complementar',
      privacyTitle: 'O que sai do Firefox',
      privacy:
        'Nada do que você digita, cola ou abre nas ferramentas, e a extensão não tem análise de uso. Ela só acessa devtab.dev: para a lista de planos Pro e, com a sua licença, se você ativar o Pro. Com o app complementar, ela conversa dentro do seu computador, não pela rede.',
      privacyLink: 'O que fica no seu computador, por completo',
      questionsTitle: 'Perguntas',
      questions: [
        {
          q: 'Como volto à página de nova guia do próprio Firefox?',
          a: 'Abra about:addons e desative o DevTab.Dev, ou remova-o. O Firefox volta a mostrar a própria página.',
        },
        {
          q: 'Posso usá-lo no Chrome e no Firefox lado a lado?',
          a: 'Sim. Cada navegador tem seus próprios projetos, rascunhos e configurações, e um só app complementar atende os dois.',
        },
        {
          q: 'Preciso de uma segunda licença do Pro para o Firefox?',
          a: 'Não. Uma licença funciona em três navegadores ao mesmo tempo, e o Firefox conta como um deles. Digite a mesma chave na página Pro da extensão.',
        },
        {
          q: 'Funciona no Firefox para Android?',
          a: 'Não. O DevTab.Dev é para o Firefox no computador.',
        },
      ],
      endTitle: 'Abra uma nova guia e experimente',
      endBody: 'Grátis, sem precisar de conta.',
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
      badgeFirefox: 'Para Chrome, Edge e Firefox',
      badgeNote: 'prévia inicial',
      title1: 'Ferramentas para desenvolvedores',
      title2: 'em cada nova guia,',
      title3: 'e também offline.',
      sub: 'JSON, JWT, Base64, hashes, expressões regulares, diffs e dezenas de outras ferramentas abrem junto com a guia. Compare código em um editor de verdade e revise as alterações que seus agentes de programação fizeram nos seus repositórios locais.',
      ctaPrimary: 'Adicionar ao Chrome',
      ctaSecondary: 'Ver as ferramentas',
      imageAlt: 'O terminal em uma guia do Chrome, com a ferramenta JWT aberta por cima',
      stats: [
        { value: '40+', label: 'ferramentas' },
        { value: '6', label: 'idiomas' },
        { value: '0', label: 'servidores necessários' },
      ],
    },
    /**
     * The hero's variants on the home pages that run its experiment (src/lib/heroExperiment.ts; English only, the
     * other languages show `hero`): two lines of the title, the second in the accent, and the line under it. Drafts
     * awaiting the owner.
     */
    heroVariants: {
      'projects-git-terminal': {
        title1: 'Seus projetos locais,',
        title2: 'git e um terminal:',
        title3: 'no seu navegador.',
        sub: 'Quando seu agente de código terminar, revise o que ele mudou, corrija uma linha, rode os testes e faça o commit, nos arquivos do seu disco, sem abrir uma IDE. Além de 40+ ferramentas de desenvolvimento offline.',
      },
      projects: {
        title1: 'Seus projetos locais,',
        title2: 'direto no navegador.',
        sub: 'Revise o que seu agente de código mudou, corrija uma linha, faça o commit e rode os testes em um terminal de verdade, sem abrir uma IDE. Além de 40+ ferramentas de desenvolvimento offline.',
      },
      inside: {
        title1: 'Código, git e um terminal:',
        title2: 'no seu navegador.',
        sub: 'Para os projetos do seu disco: diff, commit, branches, Git log e um terminal de verdade. Abre a cada nova aba.',
      },
      actions: {
        title1: 'Revise. Faça commit. Rode.',
        title2: 'No navegador.',
        sub: 'Código, git e um terminal para seus repositórios locais, sem abrir uma IDE.',
      },
      agent: {
        title1: 'Seu agente escreveu o código.',
        title2: 'Confira no navegador.',
        sub: 'Diff, commit e um terminal de verdade para os projetos do seu disco.',
      },
    },
    soon: 'Em breve na Chrome Web Store',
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
      /** The link under the strip to the list of all tools, /tools/ (never an exact count). */
      all: 'Ver as 40+ ferramentas',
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
          body: 'Com o app complementar no macOS, no Linux ou no Windows (prévia): as alterações nos seus repositórios, os commits, as branches e o histórico de cada arquivo.',
        },
        {
          label: 'Rápido',
          title: 'Abre junto com a guia',
          body: 'Cole um texto na nova guia e o DevTab.Dev abre a ferramenta certa. Ou procure uma ferramenta e pressione Enter.',
        },
        {
          label: 'Privado',
          title: 'Sem necessidade de conta',
          body: 'Todas as 40+ ferramentas são gratuitas e completas, sem conta. O Pro adiciona histórico, opções salvas e mais.',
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
          body: 'Adicione-a pela Chrome Web Store<!-- firefox -->, pelo Microsoft Edge Add-ons ou pelo Firefox Add-ons<!-- /firefox -->. Ela não pede acesso aos sites que você visita.',
          imageAlt: 'A nova guia após a instalação: busque uma ferramenta ou cole um texto',
        },
        {
          title: 'Abra uma nova guia',
          body: 'As ferramentas já estão lá. Procure uma, ou cole um texto e deixe o DevTab.Dev escolher a ferramenta.',
          imageAlt: 'As ferramentas em uma nova guia',
        },
        {
          title: 'Revise antes de fazer commit',
          body: 'Instale o app complementar no macOS, no Linux ou no Windows (prévia) e veja as alterações nos seus repositórios locais antes de fazer commit.',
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
    compare: {
      eyebrow: 'Text Diff',
      title1: 'Compare código',
      title2: 'no seu navegador.',
      body: 'O editor da extensão, na própria página: cole duas versões, veja cada mudança lado a lado e abra-o na janela inteira. Nada para instalar; o que você cola fica no seu navegador.',
      button: 'Abrir o Text Diff',
      note: 'Grátis · sem instalar · sem conta',
    },
    companion: {
      eyebrow: 'App complementar',
      title1: 'Seus projetos e um terminal,',
      title2: 'do seu computador.',
      body: 'O app complementar é um programa gratuito que dá à extensão seus repositórios locais e um terminal. Ele roda no seu computador e não abre nenhuma porta de rede.',
      command: 'No macOS e no Linux, um único comando instala e configura o app complementar:',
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
        'Todas as 40+ ferramentas, cada função completa',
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
      body: 'Adicione o DevTab.Dev ao Chrome<!-- firefox -->, ao Edge ou ao Firefox<!-- /firefox --> e abra uma nova guia.',
      soonBody: 'O DevTab.Dev está a caminho da Chrome Web Store.',
      button: 'Adicionar ao Chrome',
      note: 'Grátis, sem necessidade de conta',
    },
    footer: {
      tagline: 'Ferramentas para desenvolvedores em cada nova guia.',
      status: 'Todas as ferramentas funcionam offline',
      product: 'Produto',
      install: 'Instalar',
      account: 'Conta',
      openSource: 'Código aberto',
      repoExtension: 'Extensão',
      companion: 'Baixar o app complementar',
      repoCompanion: 'App complementar',
      repoWebsite: 'Site',
      thirdParty: 'Licenças de terceiros',
      fonts: 'Licenças das fontes',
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
    /**
     * The live tool on a tool page (docs/live-tools.md): its section's heading and note, the static example shown
     * until the tool is on the page (and without script), the labels of a worked example's input and result where the
     * tool's field has no name of its own, and the line with the store button under the tool.
     */
    live: {
      heading: 'Experimente aqui',
      note: 'A mesma ferramenta da extensão, funcionando nesta página: o que você colar fica no seu navegador.',
      example: 'Exemplo',
      input: 'Entrada',
      result: 'Resultado',
      loading: 'Carregando a ferramenta…',
      more: 'Tenha em cada nova guia, offline, com mais 40+ ferramentas. Grátis, sem conta.',
      licences: 'Licenças de terceiros do código da ferramenta',
      expand: 'Expandir',
      expandHint: 'Mostrar a ferramenta na janela inteira',
      collapse: 'Recolher',
      collapseHint: 'Voltar à página (Esc)',
      fold: 'Ocultar',
      foldHint: 'Recolher a ferramenta numa faixa: o que está nela continua',
      unfold: 'Mostrar',
      unfoldHint: 'Mostrar a ferramenta de novo',
    },
    compare: {
      lead: 'O original à esquerda, o texto alterado à direita: a mesma página de comparação da extensão. Abra ou cole seus próprios textos, ou clique no lápis acima de um lado para editá-lo, e a comparação acompanha enquanto você digita.',
      open: 'Comparar aqui',
      size: 'Baixa o editor uma única vez: {size} MB. Seu navegador o guarda para a próxima visita.',
      loading: 'Carregando o editor…',
      failed: 'O editor não carregou. A extensão tem a mesma comparação.',
      unsupported:
        'Este navegador não consegue executar o editor: ele precisa de WebGL 2. A extensão tem a mesma comparação.',
      licences: 'Licenças de terceiros do código do editor',
    },
    /** "In the guide" on a tool page: the guide's pages about the tool (src/lib/tools/guide.ts). */
    guide: {
      heading: 'No guia',
      topics: {
        tools: { title: 'Ferramentas', reason: 'Como abrir uma ferramenta, seu histórico e o que é grátis.' },
        privacy: {
          title: 'Privacidade e dados',
          reason: 'O que fica no seu computador e o que chega ao nosso servidor.',
        },
        pro: { title: 'Pro', reason: 'Opções lembradas e o histórico das suas ferramentas.' },
        projects: { title: 'Projetos', reason: 'Seus repositórios, as alterações e os diffs deles, com o companion.' },
      },
    },
    /** /tools/: the tool pages by category. */
    index: {
      names: { 'text-diff': 'Text Diff — comparar código' },
      crumb: 'Ferramentas',
      title: 'Ferramentas para desenvolvedores',
      description:
        'Ferramentas do DevTab.Dev, extensão para Chrome, Edge e Firefox, por categoria: formatação, codificação, conversores, cripto, texto, web, tempo e geradores.',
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
    /** A film of the guide on its page, and the Video guide (src/lib/docs/films.ts): `steps` folds its captions as text. */
    film: {
      film: 'Vídeo',
      next: 'A seguir',
      undo: 'Como desfazer',
      steps: 'Os passos por escrito',
      playFrom: 'Reproduzir a partir de {time}',
      length: 'Duração',
      pro: 'Pro',
      sections: {
        install: 'Instalação',
        start: 'A página inicial',
        tools: 'Ferramentas',
        projects: 'Projetos',
        files: 'Arquivos e editor',
        scratches: 'Rascunhos',
        compare: 'Comparar código',
        git: 'Alterações e commits',
        log: 'Git log e branches',
        history: 'Histórico local',
        terminal: 'Terminal',
        settings: 'Configurações',
        pro: 'Pro',
      },
    },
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
