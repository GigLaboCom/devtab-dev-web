/**
 * Brazilian Portuguese. Keys are English's (`messages/en.ts`), the strings
 * are Brazilian Portuguese. A working translation of the working English
 * texts (README.md, "Texts awaiting the owner"): translated again once the
 * owner approves them.
 */
import { wordmark } from '../wordmark.ts';
import en, { type Messages } from './en.ts';

export default {
  language: { name: 'Português (Brasil)' },
  site: {
    name: wordmark,
    skipToContent: 'Pular para o conteúdo',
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
      notOpen: 'As compras ainda não estão abertas.',
      trial: 'Experimente o Pro grátis por {days} dias. Sem cartão.',
      trialStart: 'Começar o teste grátis',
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
      errorMembers: 'Escolha de {min} a 1000 membros.',
      errorSignedOut: 'Você não está mais conectado. Entre novamente para comprar.',
      errorGuestOff: 'Comprar sem conta não está disponível agora. Entre para comprar.',
      errorPayments: 'Não foi possível iniciar o pagamento. Tente novamente mais tarde.',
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
    terms: {
      title: 'Termos de uso',
      description:
        'Os termos de uso da extensão DevTab.Dev, do seu app complementar e deste site: planos, teste, licenças, cancelamento, reembolsos e responsabilidade.',
      heading: 'Termos de uso',
      updated: 'Última atualização: 1º de dezembro de 2026',
      intro:
        'Boas-vindas ao DevTab.Dev, fornecido por {operator}. Ao instalar ou usar a extensão DevTab.Dev para Chrome, o app complementar dela ou este site, você concorda com estes termos. Se não concordar, não os use.',
      sections: [
        {
          heading: 'O que é o DevTab.Dev',
          paragraphs: ['O DevTab.Dev é uma extensão do Chrome com:'],
          items: [
            'ferramentas para desenvolvedores na página de nova guia, que funcionam offline, no seu navegador;',
            'um app complementar opcional no seu computador, que mostra as alterações que agentes de programação fazem nos seus repositórios, para revisão antes do commit;',
            'o Pro, uma assinatura paga que dá memória às ferramentas: o histórico delas e seu arquivo, opções salvas e cópia automática depois de gerar.',
          ],
        },
        {
          heading: 'Planos e preços',
          paragraphs: [
            'Todas as ferramentas são gratuitas e funcionam por completo, sem conta. O Pro é uma assinatura paga por mês ou por ano; os planos para equipes são pagos por membro.',
            'A página de planos e a página de pagamento mostram os preços atuais, o período de cobrança e os impostos aplicáveis. O preço que você vê na página de pagamento é o preço que você paga.',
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
            'Comprar e gerenciar o Pro exige uma conta neste site; a extensão em si não exige nenhuma. Onde isso for oferecido, você pode comprar sem conta, e então enviamos por e-mail um link para abri-la.',
            'Mantenha seus dados de acesso só para você: você é responsável pelo que for feito com a sua conta. Podemos suspender ou encerrar uma conta que viole estes termos.',
          ],
          items: [],
        },
        {
          heading: 'Chaves de licença',
          paragraphs: [
            'Uma compra dá a você uma chave de licença que ativa o Pro na extensão. Uma licença funciona em um número limitado de navegadores ao mesmo tempo; você pode liberar um navegador pela extensão ou pela sua conta.',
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
            'Os pagamentos são processados pelo Stripe; nunca vemos nem guardamos os dados do seu cartão. A página de pagamento mostra quem vende a assinatura para você e, onde o Stripe a vende, os termos dele se aplicam à venda, aos recibos e ao suporte de pagamento.',
          ],
          items: [],
        },
        {
          heading: 'Renovação e cancelamento',
          paragraphs: [
            'Uma assinatura é renovada ao fim de cada período até você cancelá-la. Você pode cancelar a qualquer momento pela sua conta; o Pro continua ativo até o fim do período que você pagou.',
            'Quando o Pro termina, nada do que você salvou na extensão é apagado.',
          ],
          items: [],
        },
        {
          heading: 'Reembolsos',
          paragraphs: [
            'O Pro é conteúdo digital fornecido assim que você paga. Na página de pagamento, você concorda que o fornecimento começa imediatamente e reconhece que, com isso, perde o direito de desistência (Diretiva 2011/83/UE, artigo 16, alínea m; na Alemanha, § 356(5) BGB). Por isso, os pagamentos não são reembolsados depois que um período começou.',
            'Isso não afeta seus direitos legais se o Pro não funcionar como descrito. Escreva para {email} e vamos corrigir o problema ou reembolsar você.',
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
      updated: 'Última atualização: 1º de dezembro de 2026',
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
            'A extensão não pede acesso aos sites que você visita. Se você permitir, ela lê seus sites mais visitados e os ícones deles para mostrá-los na nova guia; isso fica no seu dispositivo.',
            'Planos Pro. Na versão gratuita, a extensão baixa a lista de planos Pro do nosso servidor apenas quando você pressiona “Ver os planos” ou “Tentar novamente”; com o Pro, ela também atualiza a lista quando você abre as Configurações e a lista tem mais de um dia. A solicitação não contém nada sobre você nem sobre o que você faz nas ferramentas; seu navegador acrescenta apenas o que acrescenta a qualquer solicitação (seu endereço IP e o nome e a versão do navegador).',
            'Licença Pro. Quando você ativa o Pro, a extensão envia ao nosso servidor de licenças a chave de licença que você digitou e um número aleatório que ela cria para esta instalação, para confirmar a compra. Depois disso, cerca de uma vez por semana enquanto você usa a extensão, ela envia apenas o número da licença, o número dessa instalação e um segredo aleatório emitido para ela. Ela nunca envia nada do que você digita, cola ou abre nas ferramentas, suas configurações ou seu histórico. Desativar o Pro nas Configurações remove a licença deste navegador e libera a instalação no servidor.',
          ],
          items: [],
        },
        {
          heading: 'O app complementar',
          paragraphs: [
            'O app complementar roda no seu computador. Ele lê apenas os repositórios que você registra nele, guarda o histórico local deles no seu computador e conversa com a extensão pela mensagem nativa do Chrome. Nada do que ele lê é enviado para nós. Quando você faz push por ele, seu computador conversa com o seu próprio remoto git, como o git sempre faz.',
          ],
          items: [],
        },
        {
          heading: 'Sua conta neste site',
          paragraphs: ['Você precisa de uma conta apenas para comprar e gerenciar o Pro. Para ela, guardamos:'],
          items: [
            'seu endereço de e-mail e como você entra; com o Google, o nome e o endereço que o Google repassa;',
            'quando a conta foi criada e quando você entrou pela última vez;',
            'suas sessões de login, com o endereço IP e o navegador de onde vieram, e um registro dos eventos de login, mantidos pelo nosso serviço de login.',
          ],
        },
        {
          heading: 'Compras',
          paragraphs: [
            'O Stripe processa os pagamentos. Os dados do seu cartão, o endereço de cobrança e o país ficam com o Stripe, nunca conosco. Enviamos ao Stripe apenas um número aleatório para a página de pagamento, o preço que você escolheu, o idioma dessa página e os endereços para levar você de volta ao nosso site. Você digita seu endereço de e-mail e seu nome diretamente no Stripe.',
            'Do Stripe guardamos o número de cliente que liga sua conta aos seus pagamentos, para que você possa gerenciar a assinatura, e os eventos de pagamento, que trazem seu endereço de e-mail, por 90 dias.',
          ],
          items: [],
        },
        {
          heading: 'Licenças',
          paragraphs: [
            'De cada licença guardamos o número e de quem ela é, os números aleatórios das instalações ativadas com ela, e quando cada uma foi ativada e verificada pela última vez. Não guardamos nada sobre como você usa as ferramentas. As chaves de licença são guardadas apenas como hashes. Nosso servidor de licenças não guarda endereços IP; ele os mantém na memória por alguns minutos para limitar a frequência com que um endereço pode chamá-lo.',
          ],
          items: [],
        },
        {
          heading: 'E-mails',
          paragraphs: [
            'Enviamos os e-mails de que você precisa: para entrar ou definir uma senha, com sua chave de licença depois de uma compra, e sobre sua assinatura. Eles passam pelo nosso serviço de e-mail.',
          ],
          items: [],
        },
        {
          heading: 'Análise e cookies',
          paragraphs: [
            'Este site pode usar o Google Analytics 4 para contar visitas. Até você permitir a análise, ele recebe apenas pings sem cookies, sem identificador. Visitantes da UE são consultados primeiro; para saber se você é um deles, o site pergunta ao nosso próprio servidor, que responde apenas sim ou não. A política de cookies lista cada cookie e valor armazenado, e nela você pode mudar sua escolha.',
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
            'Google: entrar com o Google, se você escolher, e o Google Analytics, se você permitir;',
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
            'Você pode pedir a nós uma cópia dos seus dados, a correção ou exclusão deles, a restrição ou oposição ao uso e o recebimento em formato portátil; pode retirar um consentimento a qualquer momento. Para excluir sua conta, escreva para {email}. Você também pode apresentar uma reclamação a uma autoridade de proteção de dados.',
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
          heading: 'Alterações desta política',
          paragraphs: [
            'Podemos atualizar esta política; a data no início diz quando ela mudou pela última vez. Esta política foi escrita em inglês; as traduções são para sua conveniência, e o texto em inglês prevalece.',
          ],
          items: [],
        },
      ],
    },
    impressum: {
      title: 'Aviso legal',
      description:
        'Quem fornece o DevTab.Dev e este site e como falar conosco: nome, endereço, representante e endereço de contato do provedor (Impressum).',
      heading: 'Aviso legal (Impressum)',
      provider: 'Fornecido por',
      representedBy: 'Representado por',
      contact: 'Contato',
      email: 'E-mail',
      website: 'Site',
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
          'Permitem contar as visitas e ver quais páginas são lidas, para podermos melhorar o site. Usamos o Google Analytics 4. Até você permitir, ele recebe apenas pings sem cookies e sem identificador.',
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
          purpose: 'Google Analytics 4: distingue as visitas, apenas quando você permite a análise',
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
  // English placeholders until the owner's texts (en.ts, `landing`).
  landing: en.landing,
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
      LIVE_INPUT: 'Verificado a cada alteração: até {value} caracteres.',
      MAX_DEPTH: 'Aninhamento: até {value} níveis.',
      MAX_TOKEN: 'Token: até {value} caracteres.',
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
    shot: 'Imagem de uma etapa: {title}.',
    shotPending: 'A imagem desta etapa está sendo feita.',
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'Não há página neste endereço.',
    heading: 'Página não encontrada',
    message: 'Não há página neste endereço.',
    home: 'Ir para a página inicial',
  },
} satisfies Messages;
