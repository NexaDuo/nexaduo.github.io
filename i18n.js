/**
 * NexaDuo Website - Internationalization (EN + PT-BR)
 *
 * Pure client-side, no build step, no external library. Inline dictionaries.
 * Shared by index.html, privacy-policy/ and terms-of-service/.
 *
 * Conventions used in the HTML:
 *   - data-i18n="key"                     -> replaces the element content.
 *                                            <title> uses textContent; every
 *                                            other element uses innerHTML so a
 *                                            translation may contain trusted
 *                                            inline markup (spans, <strong>,
 *                                            <a>). Values are authored here,
 *                                            never user input.
 *   - data-i18n-attr="attr:key;attr2:key" -> sets one or more attributes
 *                                            (content, aria-label, alt,
 *                                            placeholder, ...) to translations.
 *
 * Detection order (see resolveLang):
 *   1. localStorage manual choice (highest priority).
 *   2. navigator.language: pt* -> pt-BR, en* -> en, anything else -> pt-BR.
 *
 * <html lang> is resolved as early as possible by a tiny inline script in the
 * <head> of each page; this file re-applies it together with the text swap.
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'nexaduo-lang';
    var SUPPORTED = ['pt', 'en'];
    var HTML_LANG = { pt: 'pt-BR', en: 'en' };

    var DICT = {
        pt: {
            // Shared: navigation, footer, language selector
            'lang.aria': 'Selecionar idioma',
            'skip': 'Pular para o conteúdo',
            'nav.home': 'Início',
            'nav.services': 'Serviços',
            'nav.products': 'Produtos',
            'nav.contact': 'Contato',
            'nav.cta': 'Fale Conosco',
            'nav.how': 'Como funciona',
            'nav.offers': 'Ofertas',
            'nav.proof': 'Prova',
            'footer.tagline': 'Agentes constroem, o gate decide, um engenheiro sênior responde pela entrega.',
            'footer.links': 'Links',
            'footer.privacy': 'Política de Privacidade',
            'footer.terms': 'Termos de Uso',
            'footer.contact_title': 'Contato',
            'footer.copyright': '&copy; 2026 NexaDuo. Todos os direitos reservados.',

            // Home - meta
            'meta.title': 'NexaDuo - Agentes constroem, o gate decide, um engenheiro sênior responde pela entrega',
            'meta.description': 'Agentes constroem, o gate decide, um engenheiro sênior responde pela entrega. Construímos seu app com um time de agentes de IA ou instalamos gates, CI e revisão no seu time.',
            'og.description': 'Software feito por agentes, com gates de segurança e revisão e um engenheiro sênior responsável. Prova no ar: Vaelo, mARC e Audio Blackbox.',
            'og.image': 'https://nexaduo.com/assets/og-pt.png',
            'og.image_alt': 'NexaDuo: Agentes constroem, o gate decide, um engenheiro sênior responde pela entrega.',
            'meta.keywords': 'software factory, agentes de IA, desenvolvimento de software, engenharia de plataforma, gates de segurança, NexaDuo',
            'og.card1': 'Agentes constroem,',
            'og.card2': 'o gate decide,',
            'og.card3': 'um engenheiro sênior responde pela entrega.',
            'og.card_sub': 'Fábrica de software com agentes de IA · Porto Alegre, RS',

            // Home - hero
            'hero.badge': 'Inovação &amp; Tecnologia',
            'hero.title': 'Agentes constroem, <span class="hero-accent">o gate decide</span>, um engenheiro sênior responde pela entrega.',
            'hero.cta_primary': 'Falar com o Alexandre',
            'hero.desc': 'A NexaDuo é uma fábrica de software com agentes de IA. Cada entrega passa por gates de segurança, revisão e testes, e um engenheiro sênior responde por ela.',
            'hero.cta_secondary': 'Como funciona',
            'hero.proof_strip': 'Porto Alegre, BR · Software próprio em produção: Vaelo, mARC e Audio Blackbox',

            // Home - architecture & telemetry spec sheet
            'spec.title': 'NEXADUO // ESPECIFICAÇÃO DE ARQUITETURA',
            'spec.status': 'PRODUÇÃO',
            'spec.row1.domain': 'Cloud &amp; Plataforma',
            'spec.row1.stack': 'AWS · Kubernetes · Docker',
            'spec.row1.detail': 'Infraestrutura resiliente, sistemas orientados a eventos e observabilidade ponta a ponta.',
            'spec.row2.domain': 'Fluxos Agênticos',
            'spec.row2.stack': 'mARC · Gateways LLM · RAG',
            'spec.row2.detail': 'Equipes de especialistas de IA (@dev, @sre, @sec, @rev) integradas ao ciclo de entrega.',
            'spec.row3.domain': 'Criptografia &amp; Sync',
            'spec.row3.stack': 'Zero-Knowledge E2E · Sync',
            'spec.row3.detail': 'Dados cifrados nos dispositivos com sincronização determinística em produção no Vaelo.',
            'spec.row4.domain': 'Governança &amp; Entrega',
            'spec.row4.stack': 'CI/CD · @sec · Playwright',
            'spec.row4.detail': 'Pipelines automatizados com validação contínua de segurança e performance.',
            'spec.footer_label': 'Sistemas próprios auditáveis em produção:',
            'spec.footer_cta': 'Ver Vaelo &amp; mARC',

            // Home - services
            'services.tag': 'Serviços',
            'services.title': 'Duas formas de trabalhar com a NexaDuo',
            'services.desc': 'Sem pacote genérico: cada projeto tem o escopo definido em conversa. Nos dois casos, o código, o harness e a documentação ficam com você.',
            'service1.scope': 'OFERTA A · ESCOPO FECHADO',
            'service1.title': 'Construir o seu app com agentes',
            'service1.desc': 'Para founders e PMEs que querem um app ou produto pronto, sem montar um time. Definimos o escopo, nossos agentes constroem e um engenheiro sênior entrega.',
            'service1.item1': 'Especificação e escopo fechado',
            'service1.item2': 'Implementação por agentes',
            'service1.item3': 'Gates de segurança e revisão',
            'service1.item4': 'Repositório e documentação entregues',
            'service2.scope': 'OFERTA B · PARA TIMES DE ENGENHARIA',
            'service2.title': 'Instalar agentes e gates no seu time',
            'service2.desc': 'Para times que já têm código e querem rodar agentes com segurança. Montamos no seu repositório o harness, os gates, o CI e a revisão, e o time passa a operar com eles.',
            'service2.item1': 'Harness e AGENTS.md',
            'service2.item2': 'Gates @sec e @rev',
            'service2.item3': 'CI/CD e testes',
            'service2.item4': 'Revisão por gates e decisões de risco com um responsável',

            // Home - how it works
            'how.title': 'Como funciona',
            'how.desc': 'O agente não aprova o próprio trabalho. Quem decide se passa é o gate, e as decisões de produto e de risco ficam com uma pessoa.',
            'how.step1.title': 'Especificação',
            'how.step1.desc': 'A intenção vira especificação escrita, com escopo e critérios de aceite. Quem define o que construir é uma pessoa.',
            'how.step2.title': 'Agente implementa',
            'how.step2.desc': 'Agentes especialistas implementam a partir da especificação, seguindo as regras do AGENTS.md do projeto.',
            'how.step3.title': 'Gates decidem',
            'how.step3.desc': 'Segurança, revisão, testes e CI avaliam o resultado de forma independente de quem escreveu o código. Os achados ficam registrados.',
            'how.chip.tests': 'testes',
            'how.step4.title': 'Decisão humana',
            'how.step4.desc': 'Decisões de produto e de risco vão para o engenheiro sênior responsável, como issue no GitHub.',
            'how.step5.title': 'Deploy',
            'how.step5.desc': 'Quando os gates aprovam, um agente com credencial de deploy publica pelo CI.',

            // Home - proof
            'proof.title': 'Números que dá para conferir',
            'proof.desc': 'Medidos em 08/12/2026. Onde o repositório é público, o link leva direto à fonte.',
            'proof.ab.stat': '27 dias',
            'proof.ab.title': 'Audio Blackbox, do primeiro commit ao pedido de produção',
            'proof.ab.desc': 'Primeiro commit em 19/08/2026. Pedido de produção na Google Play 27 dias depois, e o app está na loja.',
            'proof.vl.stat': 'Web + Android + iPhone',
            'proof.vl.title': 'Vaelo, no ar na web, na Google Play e na App Store',
            'proof.vl.desc': 'Primeiro commit em 19/10/2026. Hoje o app roda em app.vaelo.club, na Google Play e na App Store.',
            'proof.vc.stat': '94%',
            'proof.vc.title': 'Vaelo, commits com coautoria de agente',
            'proof.vc.desc': '2.752 de 2.937 commits na main têm o trailer Co-Authored-By de um agente. Contagem de 08/12/2026, feita no histórico do git.',
            'proof.vc.note': 'Repositório privado, por isso sem link.',
            'proof.mc.stat': '218',
            'proof.mc.title': 'mARC, pull requests mergeados',
            'proof.mc.desc': 'Repositório público com gate obrigatório de @sec e @rev antes do merge. Contagem de PRs mergeados em 08/12/2026.',
            'proof.link.play': 'Google Play',
            'proof.link.appstore': 'App Store',
            'proof.link.repo_public': 'Repositório público',
            'proof.link.web': 'Abrir no navegador',
            'proof.link.prs': 'PRs mergeados',

            // Home - products
            'products.title': 'Produtos',
            'products.desc': 'Software que construímos, mantemos e usamos no dia a dia.',
            'product.vaelo.status': 'Na web, no Android e no iPhone',
            'product.vaelo.pitch': 'Despesas em grupo, sem entregar seus dados.',
            'product.vaelo.desc': 'O app para dividir as contas da viagem, da casa ou dos amigos. Os lançamentos ficam nos aparelhos e só viajam cifrados de ponta a ponta.',
            'product.vaelo.point1': 'Cifrado de ponta a ponta: o servidor só repassa dados que não consegue ler',
            'product.vaelo.point2': 'Funciona sem internet e sincroniza quando a conexão volta',
            'product.vaelo.point3': 'Partes iguais, valores exatos, porcentagem ou cotas, com correção pelo IPCA',
            'product.vaelo.open': 'Usar no navegador',
            'product.vaelo.screen_alt': 'Tela do Vaelo: grupo Viagem para Paraty com saldo a receber e botões de despesa, acerto e convite',
            'product.vaelo.play': 'Baixar no Google Play',
            'product.vaelo.appstore': 'Baixar na App Store',
            'product.vaelo.site': 'Conhecer o Vaelo',
            'lab.title': 'Open source e experimentos',
            'project.marc.title': 'mARC (Multi-Agent Relay Control)',
            'project.marc.desc': 'Uma equipe de agentes de IA operando como especialistas em um console estilo IRC. Construído sobre Claude Code, Google Antigravity e Copilot CLI. Automatiza o desenvolvimento de ponta a ponta com papéis definidos: @dev, @sre, @design, @sec e @rev.',
            'project.debora.title': 'Débora Whisper',
            'project.debora.desc': 'Ditado por voz e modo conversacional 100% local para Windows e Linux, acelerado em Intel NPU (OpenVINO) ou NVIDIA RTX (CUDA), com overlay Dynamic Island e integração direta com Claude Code.',
            'project.audio_blackbox.title': 'Audio Blackbox',
            'project.audio_blackbox.desc': 'Um gravador de áudio de memória contínua para Android que mantém uma janela rolante de áudio e salva no armazenamento apenas quando você pede.',
            'project.repo': 'Repositório',
            'project.visit': 'Visitar Site',

            // Home - publications
            'pub.title': 'Publicações e artigos técnicos',
            'pub.desc': 'Artigos sobre arquitetura de agentes, engenharia de plataforma e sistemas em produção.',
            'pub.item4.title': 'Dois apps na Google Play, construídos por um time de agentes de IA',
            'pub.item4.date': 'Dez 2026',
            'pub.item4.desc': 'Como o Audio Blackbox e o Vaelo chegaram à loja com o mARC: agentes constroem, gates de segurança e revisão barram o que não passa, e um engenheiro sênior responde pela entrega.',
            'pub.item1.title': 'I Gave Claude Code a Voice on My Windows Laptop. The Slowest Part Is the Voice.',
            'pub.item1.date': 'Out 2026',
            'pub.item1.desc': 'Análise de latência e arquitetura ao integrar síntese de voz neural local ao fluxo diário de engenharia com Claude Code no Windows.',
            'pub.item2.title': 'My AI team has a tech lead, a board, and a security gate it can’t skip',
            'pub.item2.date': 'Jul 2026',
            'pub.item2.desc': 'Como estruturamos o mARC para operar um repositório real com especialistas isolados (@techlead, @dev, @sre, @sec, @rev) e gate de segurança obrigatório antes do merge.',
            'pub.item3.title': 'Fale com o Xerife!!',
            'pub.item3.date': 'Jul 2021',
            'pub.item3.tag': 'Engenharia',
            'pub.item3.desc': 'Publicado no blog de engenharia da Warren Brasil sobre organização de times técnicos, proteção de foco e triagem de incidentes em escala.',

            // Home - FAQ
            'faq.title': 'Perguntas frequentes',
            'faq.desc': 'Respostas diretas para quem está avaliando a NexaDuo.',
            'faq.q1': 'O que a NexaDuo faz?',
            'faq.a1': 'A NexaDuo é uma fábrica de software com agentes de IA, de Porto Alegre, RS. Construímos apps e produtos com um time de agentes, ou instalamos agentes, gates, CI e revisão no time de engenharia do cliente.',
            'faq.q2': 'Como funciona a revisão do código feito por agentes?',
            'faq.a2': 'Depois que o agente implementa, os gates avaliam o resultado: segurança (@sec), revisão (@rev), testes e CI. Eles são independentes de quem escreveu o código e os achados ficam registrados. Só o que passa nos gates segue para o deploy.',
            'faq.q3': 'Quem responde pela entrega?',
            'faq.a3': 'Um engenheiro sênior, Alexandre Machado, fundador da NexaDuo. As decisões de produto e de risco chegam a ele como issue no GitHub.',
            'faq.q4': 'Onde posso conferir que isso funciona?',
            'faq.a4': 'Na seção de números: o Audio Blackbox foi do primeiro commit ao pedido de produção na Google Play em 27 dias, o Vaelo está no ar na web, na Google Play e na App Store, e o mARC é um repositório público no GitHub com gate obrigatório de segurança e revisão.',
            'faq.q5': 'O código fica comigo?',
            'faq.a5': 'Sim. Nos dois casos, o código, o harness e a documentação ficam com o cliente.',
            'faq.q6': 'Vocês constroem apps com agentes de IA para quem não tem time de engenharia?',
            'faq.a6': 'Sim. Para founders e PMEs, a oferta A constrói o app ou produto com escopo fechado, definido em conversa. Não há preço de tabela: escreva para contato@nexaduo.com.',

            // Home - contact
            'contact.tag': 'Contato',
            'contact.title': 'Vamos conversar sobre seu projeto',
            'contact.desc': 'Sem formulário e sem funil: você fala direto com o Alexandre, que responde pela entrega.',
            'contact.team_title': 'Liderança &amp; Engenharia',
            'contact.person_role': 'Fundador &amp; Engenheiro Principal',
            'contact.info_title': 'Canais Diretos &amp; Registro',
            'contact.location': 'Porto Alegre, RS - Brasil',

            // Legal (shared bits)
            'legal.tag': 'Legal',
            'legal.updated': 'Última atualização: junho de 2026',
            'legal.li_email': '<strong>E-mail:</strong> <a href="mailto:contato@nexaduo.com">contato@nexaduo.com</a>',
            'legal.li_company': '<strong>Empresa:</strong> NexaDuo — CNPJ 29.667.108/0001-14',
            'legal.li_address': '<strong>Endereço:</strong> Porto Alegre, RS — Brasil',

            // Privacy Policy
            'privacy.meta_title': 'Política de Privacidade - NexaDuo',
            'privacy.meta_description': 'Política de Privacidade da NexaDuo. Saiba como coletamos, usamos e protegemos suas informações.',
            'privacy.h1': 'Política de Privacidade',
            'privacy.updated': 'Última atualização: dezembro de 2026',
            'privacy.intro': 'A NexaDuo ("nós", "nosso") está comprometida com a proteção da sua privacidade. Esta política descreve como coletamos, usamos e protegemos as informações obtidas por meio do nosso site <strong>nexaduo.com</strong>.',
            'privacy.h2_1': '1. Informações que coletamos',
            'privacy.p_1': 'Coletamos informações que você nos fornece diretamente, como nome e e-mail ao entrar em contato, e informações coletadas automaticamente, como dados de navegação, endereço IP e tipo de dispositivo.',
            'privacy.h2_2': '2. Uso das informações',
            'privacy.p_2': 'Utilizamos suas informações para:',
            'privacy.li_2_1': 'Responder às suas solicitações e fornecer nossos serviços;',
            'privacy.li_2_2': 'Melhorar a experiência de navegação no site;',
            'privacy.li_2_3': 'Enviar comunicações relacionadas aos serviços contratados;',
            'privacy.li_2_4': 'Cumprir obrigações legais e regulatórias.',
            'privacy.h2_3': '3. Compartilhamento de informações',
            'privacy.p_3': 'Não vendemos nem compartilhamos seus dados pessoais com terceiros para fins comerciais. Podemos compartilhar informações com prestadores de serviços tecnológicos estritamente necessários para a operação do site e dos nossos serviços, mediante acordos de confidencialidade.',
            'privacy.h2_4': '4. Serviços de terceiros',
            'privacy.p_4': 'Nosso site utiliza ferramentas de terceiros para análise e infraestrutura, incluindo serviços da <strong>Google LLC</strong> (Google Cloud, Google Fonts e Google Analytics) e o <strong>Microsoft Clarity</strong>, da Microsoft Corporation, que registra dados de sessão e mapas de interação (cliques, rolagem e movimento do cursor) para análise de uso. O uso dessas ferramentas é regido pelas respectivas políticas de privacidade, como a do Google, disponível em <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>, e a da Microsoft, disponível em <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">privacy.microsoft.com</a>.',
            'privacy.h2_5': '5. Cookies',
            'privacy.p_5': 'Utilizamos cookies e tecnologias semelhantes para melhorar a navegação e analisar o uso do site. Você pode configurar seu navegador para recusar cookies, mas isso pode afetar algumas funcionalidades do site.',
            'privacy.h2_6': '6. Seus direitos (LGPD)',
            'privacy.p_6': 'Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem direito a:',
            'privacy.li_6_1': 'Confirmar a existência de tratamento de seus dados;',
            'privacy.li_6_2': 'Acessar, corrigir ou excluir seus dados;',
            'privacy.li_6_3': 'Solicitar a portabilidade de seus dados;',
            'privacy.li_6_4': 'Revogar o consentimento previamente concedido.',
            'privacy.p_6b': 'Para exercer qualquer um desses direitos, entre em contato pelo e-mail <a href="mailto:contato@nexaduo.com">contato@nexaduo.com</a>.',
            'privacy.h2_7': '7. Segurança',
            'privacy.p_7': 'Adotamos medidas técnicas e organizacionais adequadas para proteger seus dados contra acesso não autorizado, perda ou destruição.',
            'privacy.h2_8': '8. Retenção de dados',
            'privacy.p_8': 'Mantemos seus dados apenas pelo tempo necessário para cumprir as finalidades descritas nesta política ou conforme exigido por lei.',
            'privacy.h2_9': '9. Alterações nesta política',
            'privacy.p_9': 'Podemos atualizar esta política periodicamente. A data de "última atualização" no topo desta página indica quando ocorreu a revisão mais recente.',
            'privacy.h2_10': '10. Contato',
            'privacy.p_10': 'Em caso de dúvidas sobre esta política, entre em contato:',

            // Terms of Service
            'terms.meta_title': 'Termos de Uso - NexaDuo',
            'terms.meta_description': 'Termos de Uso da NexaDuo. Leia as condições que regem o uso do nosso site e serviços.',
            'terms.h1': 'Termos de Uso',
            'terms.intro': 'Ao acessar e utilizar o site <strong>nexaduo.com</strong>, você concorda com os presentes Termos de Uso. Se não concordar com qualquer disposição, por favor, não utilize o site.',
            'terms.h2_1': '1. Sobre a NexaDuo',
            'terms.p_1': 'A NexaDuo é uma empresa brasileira de tecnologia (CNPJ 29.667.108/0001-14), sediada em Porto Alegre, RS, especializada em consultoria tecnológica, desenvolvimento de software e soluções de dados e analytics.',
            'terms.h2_2': '2. Uso do site',
            'terms.p_2': 'O site nexaduo.com tem caráter informativo e institucional. Você se compromete a utilizá-lo somente para fins lícitos e a não praticar atos que possam prejudicar a NexaDuo, outros usuários ou terceiros, incluindo:',
            'terms.li_2_1': 'Acesso não autorizado a sistemas ou dados;',
            'terms.li_2_2': 'Distribuição de conteúdo malicioso ou ilegal;',
            'terms.li_2_3': 'Reprodução do conteúdo sem autorização prévia e por escrito.',
            'terms.h2_3': '3. Propriedade intelectual',
            'terms.p_3': 'Todo o conteúdo disponível no site — incluindo textos, imagens, logotipos e código-fonte — é de propriedade exclusiva da NexaDuo ou de seus licenciantes, protegido pela legislação brasileira de direitos autorais (Lei nº 9.610/1998). É vedada qualquer reprodução ou uso sem autorização.',
            'terms.h2_4': '4. Serviços contratados',
            'terms.p_4': 'Os serviços prestados pela NexaDuo são regidos por contratos individuais celebrados com cada cliente. Esses contratos prevalecem sobre estes Termos de Uso no que se refere às obrigações das partes.',
            'terms.h2_5': '5. Limitação de responsabilidade',
            'terms.p_5': 'O site é fornecido "como está", sem garantias de disponibilidade ininterrupta. A NexaDuo não se responsabiliza por danos decorrentes de interrupções, erros ou uso indevido do site por terceiros.',
            'terms.h2_6': '6. Links externos',
            'terms.p_6': 'O site pode conter links para sites de terceiros. A NexaDuo não controla e não se responsabiliza pelo conteúdo ou pelas práticas de privacidade desses sites.',
            'terms.h2_7': '7. Legislação aplicável',
            'terms.p_7': 'Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil. Fica eleito o foro da Comarca de Porto Alegre, RS, para dirimir quaisquer conflitos decorrentes desta relação, com renúncia a qualquer outro, por mais privilegiado que seja.',
            'terms.h2_8': '8. Alterações nos termos',
            'terms.p_8': 'Podemos revisar estes Termos de Uso a qualquer momento. A data de "última atualização" no topo desta página indica quando ocorreu a revisão mais recente. O uso continuado do site após alterações constitui aceitação dos novos termos.',
            'terms.h2_9': '9. Contato',
            'terms.p_9': 'Para dúvidas ou solicitações relacionadas a estes Termos de Uso:'
        },
        en: {
            // Shared: navigation, footer, language selector
            'lang.aria': 'Language selector',
            'skip': 'Skip to content',
            'nav.home': 'Home',
            'nav.services': 'Services',
            'nav.products': 'Products',
            'nav.contact': 'Contact',
            'nav.cta': 'Get in Touch',
            'nav.how': 'How it works',
            'nav.offers': 'Offers',
            'nav.proof': 'Proof',
            'footer.tagline': 'Agents build. Gates decide. A senior engineer is accountable.',
            'footer.links': 'Links',
            'footer.privacy': 'Privacy Policy',
            'footer.terms': 'Terms of Service',
            'footer.contact_title': 'Contact',
            'footer.copyright': '&copy; 2026 NexaDuo. All rights reserved.',

            // Home - meta
            'meta.title': 'NexaDuo - Agents build. Gates decide. A senior engineer is accountable.',
            'meta.description': 'Agents build, gates decide, a senior engineer is accountable. We build your app with a team of AI agents, or install gates, CI and review in your team.',
            'og.description': 'Software built by agents, with security and review gates and an accountable senior engineer. Live proof: Vaelo, mARC and Audio Blackbox.',
            'og.image': 'https://nexaduo.com/assets/og-en.png',
            'og.image_alt': 'NexaDuo: Agents build. Gates decide. A senior engineer is accountable.',
            'meta.keywords': 'software factory, AI agents, software development, platform engineering, security gates, NexaDuo',
            'og.card1': 'Agents build.',
            'og.card2': 'Gates decide.',
            'og.card3': 'A senior engineer is accountable.',
            'og.card_sub': 'A software factory run by AI agents · Porto Alegre, Brazil',

            // Home - hero
            'hero.badge': 'Innovation &amp; Technology',
            'hero.title': 'Agents build. <span class="hero-accent">Gates decide.</span> A senior engineer is accountable.',
            'hero.cta_primary': 'Talk to Alexandre',
            'hero.desc': 'NexaDuo is a software factory run by AI agents. Every delivery goes through security, review and test gates, and a senior engineer is accountable for it.',
            'hero.cta_secondary': 'How it works',
            'hero.proof_strip': 'Porto Alegre, BR · Shipped in-house software: Vaelo, mARC and Audio Blackbox',

            // Home - architecture & telemetry spec sheet
            'spec.title': 'NEXADUO // ARCHITECTURE SPECIFICATION',
            'spec.status': 'PRODUCTION',
            'spec.row1.domain': 'Cloud &amp; Platform',
            'spec.row1.stack': 'AWS · Kubernetes · Docker',
            'spec.row1.detail': 'Resilient cloud infrastructure, event-driven systems, and end-to-end observability.',
            'spec.row2.domain': 'Agentic Workflows',
            'spec.row2.stack': 'mARC · LLM Gateways · RAG',
            'spec.row2.detail': 'Autonomous specialist agent teams (@dev, @sre, @sec, @rev) integrated into engineering delivery.',
            'spec.row3.domain': 'Cryptography &amp; Sync',
            'spec.row3.stack': 'Zero-Knowledge E2E · Sync',
            'spec.row3.detail': 'Client-side encrypted records with deterministic offline sync running in production in Vaelo.',
            'spec.row4.domain': 'Governance &amp; Delivery',
            'spec.row4.stack': 'CI/CD · @sec · Playwright',
            'spec.row4.detail': 'Automated deployment pipelines with continuous security and performance verification.',
            'spec.footer_label': 'Auditable in-house systems in production:',
            'spec.footer_cta': 'Inspect Vaelo &amp; mARC',

            // Home - services
            'services.tag': 'Services',
            'services.title': 'Two ways to work with NexaDuo',
            'services.desc': 'No generic packages: each project is scoped in a conversation. In both cases, the code, the harness and the docs stay with you.',
            'service1.scope': 'OFFER A · FIXED SCOPE',
            'service1.title': 'Build your app with agents',
            'service1.desc': 'For founders and small businesses who want a finished app or product without assembling a team. We fix the scope, our agents build it, and a senior engineer delivers.',
            'service1.item1': 'Written spec, fixed scope',
            'service1.item2': 'Built by agents',
            'service1.item3': 'Security and review gates',
            'service1.item4': 'Repository and docs delivered',
            'service2.scope': 'OFFER B · FOR ENGINEERING TEAMS',
            'service2.title': 'Install agents and gates in your team',
            'service2.desc': 'For teams that already have code and want to run agents safely. We set up the harness, gates, CI and review in your repository, and your team operates with them.',
            'service2.item1': 'Harness and AGENTS.md',
            'service2.item2': '@sec and @rev gates',
            'service2.item3': 'CI/CD and tests',
            'service2.item4': 'Gate review, with a named owner for risk decisions',

            // Home - how it works
            'how.title': 'How it works',
            'how.desc': 'The agent does not approve its own work. The gate decides whether it passes, and product and risk decisions stay with a person.',
            'how.step1.title': 'Spec',
            'how.step1.desc': 'Intent becomes a written spec with scope and acceptance criteria. A person decides what gets built.',
            'how.step2.title': 'Agent builds',
            'how.step2.desc': 'Specialist agents implement from the spec, following the rules in the project\'s AGENTS.md.',
            'how.step3.title': 'Gates decide',
            'how.step3.desc': 'Security, review, tests and CI evaluate the result independently of whoever wrote the code. Findings are recorded.',
            'how.chip.tests': 'tests',
            'how.step4.title': 'Human decision',
            'how.step4.desc': 'Product and risk decisions go to the accountable senior engineer as a GitHub issue.',
            'how.step5.title': 'Deploy',
            'how.step5.desc': 'Once the gates pass, an agent with deploy credentials ships it through CI.',

            // Home - proof
            'proof.title': 'Numbers you can check',
            'proof.desc': 'Measured on Dec 8, 2026. Where the repository is public, the link goes straight to the source.',
            'proof.ab.stat': '27 days',
            'proof.ab.title': 'Audio Blackbox, first commit to production request',
            'proof.ab.desc': 'First commit on Aug 19, 2026. Production request on Google Play 27 days later, and the app is on the store.',
            'proof.vl.stat': 'Web + Android + iPhone',
            'proof.vl.title': 'Vaelo, live on the web, Google Play and the App Store',
            'proof.vl.desc': 'First commit on Oct 19, 2026. Today the app runs at app.vaelo.club, on Google Play and on the App Store.',
            'proof.vc.stat': '94%',
            'proof.vc.title': 'Vaelo, commits co-authored by an agent',
            'proof.vc.desc': '2,752 of 2,937 commits on main carry an agent Co-Authored-By trailer. Counted on Dec 8, 2026, from the git history.',
            'proof.vc.note': 'Private repository, so no link.',
            'proof.mc.stat': '218',
            'proof.mc.title': 'mARC, merged pull requests',
            'proof.mc.desc': 'Public repository with a mandatory @sec and @rev gate before merge. Count of merged PRs on Dec 8, 2026.',
            'proof.link.play': 'Google Play',
            'proof.link.appstore': 'App Store',
            'proof.link.repo_public': 'Public repository',
            'proof.link.web': 'Open in the browser',
            'proof.link.prs': 'Merged PRs',

            // Home - products
            'products.title': 'Products',
            'products.desc': 'Software we build, maintain, and use every day.',
            'product.vaelo.status': 'On the web, Android and iPhone',
            'product.vaelo.pitch': 'Group expenses, without giving away your data.',
            'product.vaelo.desc': 'The app for splitting the bills of a trip, a shared home, or a night out. Entries live on your devices and only travel end-to-end encrypted.',
            'product.vaelo.point1': 'End-to-end encrypted: the server only relays data it cannot read',
            'product.vaelo.point2': 'Works offline and syncs when the connection comes back',
            'product.vaelo.point3': 'Equal splits, exact amounts, percentages, or shares, with Brazilian IPCA inflation correction',
            'product.vaelo.open': 'Open in the browser',
            'product.vaelo.screen_alt': 'Vaelo screen: a trip group with the amount you receive and buttons to add an expense, settle up, and invite',
            'product.vaelo.play': 'Get it on Google Play',
            'product.vaelo.appstore': 'Get it on the App Store',
            'product.vaelo.site': 'Discover Vaelo',
            'lab.title': 'Open source and experiments',
            'project.marc.title': 'mARC (Multi-Agent Relay Control)',
            'project.marc.desc': 'An AI agent team operating as specialists in an IRC-style console. Built on Claude Code, Google Antigravity, and Copilot CLI. Automates end-to-end development with defined @dev, @sre, @design, @sec, and @rev roles.',
            'project.debora.title': 'Débora Whisper',
            'project.debora.desc': '100% local voice-to-text dictation and conversational harness for Windows and Linux, accelerated on Intel NPU (OpenVINO) or NVIDIA RTX (CUDA), featuring a Dynamic Island overlay and direct Claude Code mode.',
            'project.audio_blackbox.title': 'Audio Blackbox',
            'project.audio_blackbox.desc': 'A continuous memory audio recorder for Android that keeps a rolling window of audio and writes to storage only when explicitly requested.',
            'project.repo': 'Repository',
            'project.visit': 'Visit Site',

            // Home - publications
            'pub.title': 'Publications and technical writing',
            'pub.desc': 'Field notes on agentic architecture, platform engineering, and production systems.',
            'pub.item4.title': 'Dois apps na Google Play, construídos por um time de agentes de IA',
            'pub.item4.date': 'Dec 2026',
            'pub.item4.desc': 'How Audio Blackbox and Vaelo reached the Play Store with mARC: agents build, security and review gates stop what fails, and a senior engineer is accountable for the delivery. Post in Portuguese.',
            'pub.item1.title': 'I Gave Claude Code a Voice on My Windows Laptop. The Slowest Part Is the Voice.',
            'pub.item1.date': 'Oct 2026',
            'pub.item1.desc': 'Latency and architecture breakdown of wiring local neural speech synthesis into a daily Claude Code engineering workflow on Windows.',
            'pub.item2.title': 'My AI team has a tech lead, a board, and a security gate it can’t skip',
            'pub.item2.date': 'Jul 2026',
            'pub.item2.desc': 'How we built mARC to run a real repository with isolated specialist roles (@techlead, @dev, @sre, @sec, @rev) and a mandatory pre-merge security gate.',
            'pub.item3.title': 'Fale com o Xerife!!',
            'pub.item3.date': 'Jul 2021',
            'pub.item3.tag': 'Engineering',
            'pub.item3.desc': 'Published on the Warren Brazil engineering blog on technical team organization, protecting engineering focus, and scaling incident triage.',

            // Home - FAQ
            'faq.title': 'Frequently asked questions',
            'faq.desc': 'Direct answers for anyone evaluating NexaDuo.',
            'faq.q1': 'What does NexaDuo do?',
            'faq.a1': 'NexaDuo is a software factory run by AI agents, based in Porto Alegre, Brazil. We build apps and products with a team of agents, or install agents, gates, CI and review in the client\'s engineering team.',
            'faq.q2': 'How is code written by agents reviewed?',
            'faq.a2': 'After the agent implements, the gates evaluate the result: security (@sec), review (@rev), tests and CI. They are independent of whoever wrote the code and findings are recorded. Only what passes the gates moves on to deploy.',
            'faq.q3': 'Who is accountable for the delivery?',
            'faq.a3': 'A senior engineer, Alexandre Machado, founder of NexaDuo. Product and risk decisions reach him as a GitHub issue.',
            'faq.q4': 'Where can I check that this works?',
            'faq.a4': 'In the numbers section: Audio Blackbox went from first commit to a production request on Google Play in 27 days, Vaelo is live on the web, Google Play and the App Store, and mARC is a public GitHub repository with a mandatory security and review gate.',
            'faq.q5': 'Does the code stay with me?',
            'faq.a5': 'Yes. In both offers, the code, the harness and the docs stay with the client.',
            'faq.q6': 'Do you build apps with AI agents for people without an engineering team?',
            'faq.a6': 'Yes. For founders and small businesses, offer A builds the app or product with a fixed scope, defined in a conversation. There is no list price: write to contato@nexaduo.com.',

            // Home - contact
            'contact.tag': 'Contact',
            'contact.title': "Let's talk about your project",
            'contact.desc': 'No form, no funnel: you talk directly to Alexandre, who is accountable for the delivery.',
            'contact.team_title': 'Leadership &amp; Engineering',
            'contact.person_role': 'Founder &amp; Principal Engineer',
            'contact.info_title': 'Direct Channels &amp; Registration',
            'contact.location': 'Porto Alegre, RS - Brazil',

            // Legal (shared bits)
            'legal.tag': 'Legal',
            'legal.updated': 'Last updated: June 2026',
            'legal.li_email': '<strong>Email:</strong> <a href="mailto:contato@nexaduo.com">contato@nexaduo.com</a>',
            'legal.li_company': '<strong>Company:</strong> NexaDuo — Tax ID (CNPJ) 29.667.108/0001-14',
            'legal.li_address': '<strong>Address:</strong> Porto Alegre, RS — Brazil',

            // Privacy Policy
            'privacy.meta_title': 'Privacy Policy - NexaDuo',
            'privacy.meta_description': 'NexaDuo Privacy Policy. Learn how we collect, use, and protect your information.',
            'privacy.h1': 'Privacy Policy',
            'privacy.updated': 'Last updated: December 2026',
            'privacy.intro': 'NexaDuo ("we", "our") is committed to protecting your privacy. This policy describes how we collect, use, and protect the information obtained through our website <strong>nexaduo.com</strong>.',
            'privacy.h2_1': '1. Information we collect',
            'privacy.p_1': 'We collect information you provide directly, such as name and email when contacting us, and information collected automatically, such as browsing data, IP address, and device type.',
            'privacy.h2_2': '2. Use of information',
            'privacy.p_2': 'We use your information to:',
            'privacy.li_2_1': 'Respond to your requests and provide our services;',
            'privacy.li_2_2': 'Improve the browsing experience on the site;',
            'privacy.li_2_3': 'Send communications related to contracted services;',
            'privacy.li_2_4': 'Comply with legal and regulatory obligations.',
            'privacy.h2_3': '3. Sharing of information',
            'privacy.p_3': 'We do not sell or share your personal data with third parties for commercial purposes. We may share information with technology service providers strictly necessary for the operation of the site and our services, under confidentiality agreements.',
            'privacy.h2_4': '4. Third-party services',
            'privacy.p_4': 'Our site uses third-party tools for analytics and infrastructure, including services from <strong>Google LLC</strong> (Google Cloud, Google Fonts, and Google Analytics) and <strong>Microsoft Clarity</strong>, from Microsoft Corporation, which records session data and interaction heatmaps (clicks, scrolling, and cursor movement) for usage analysis. The use of these tools is governed by their respective privacy policies, such as Google\'s, available at <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>, and Microsoft\'s, available at <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">privacy.microsoft.com</a>.',
            'privacy.h2_5': '5. Cookies',
            'privacy.p_5': 'We use cookies and similar technologies to improve navigation and analyze site usage. You can configure your browser to refuse cookies, but this may affect some site features.',
            'privacy.h2_6': '6. Your rights (LGPD)',
            'privacy.p_6': 'Under the Brazilian General Data Protection Law (Law No. 13,709/2018), you have the right to:',
            'privacy.li_6_1': 'Confirm the existence of processing of your data;',
            'privacy.li_6_2': 'Access, correct, or delete your data;',
            'privacy.li_6_3': 'Request the portability of your data;',
            'privacy.li_6_4': 'Revoke previously granted consent.',
            'privacy.p_6b': 'To exercise any of these rights, contact us at <a href="mailto:contato@nexaduo.com">contato@nexaduo.com</a>.',
            'privacy.h2_7': '7. Security',
            'privacy.p_7': 'We adopt appropriate technical and organizational measures to protect your data against unauthorized access, loss, or destruction.',
            'privacy.h2_8': '8. Data retention',
            'privacy.p_8': 'We retain your data only for as long as necessary to fulfill the purposes described in this policy or as required by law.',
            'privacy.h2_9': '9. Changes to this policy',
            'privacy.p_9': 'We may update this policy periodically. The "last updated" date at the top of this page indicates when the most recent revision occurred.',
            'privacy.h2_10': '10. Contact',
            'privacy.p_10': 'If you have questions about this policy, contact us:',

            // Terms of Service
            'terms.meta_title': 'Terms of Service - NexaDuo',
            'terms.meta_description': 'NexaDuo Terms of Service. Read the conditions governing the use of our site and services.',
            'terms.h1': 'Terms of Service',
            'terms.intro': 'By accessing and using the website <strong>nexaduo.com</strong>, you agree to these Terms of Service. If you do not agree with any provision, please do not use the site.',
            'terms.h2_1': '1. About NexaDuo',
            'terms.p_1': 'NexaDuo is a Brazilian technology company (Tax ID/CNPJ 29.667.108/0001-14), headquartered in Porto Alegre, RS, specialized in technology consulting, software development, and data and analytics solutions.',
            'terms.h2_2': '2. Use of the site',
            'terms.p_2': 'The nexaduo.com site is informational and institutional in nature. You agree to use it only for lawful purposes and not to engage in acts that may harm NexaDuo, other users, or third parties, including:',
            'terms.li_2_1': 'Unauthorized access to systems or data;',
            'terms.li_2_2': 'Distribution of malicious or illegal content;',
            'terms.li_2_3': 'Reproduction of content without prior written authorization.',
            'terms.h2_3': '3. Intellectual property',
            'terms.p_3': 'All content available on the site — including text, images, logos, and source code — is the exclusive property of NexaDuo or its licensors, protected by Brazilian copyright law (Law No. 9,610/1998). Any reproduction or use without authorization is prohibited.',
            'terms.h2_4': '4. Contracted services',
            'terms.p_4': 'The services provided by NexaDuo are governed by individual contracts entered into with each client. These contracts prevail over these Terms of Service regarding the obligations of the parties.',
            'terms.h2_5': '5. Limitation of liability',
            'terms.p_5': 'The site is provided "as is", without guarantees of uninterrupted availability. NexaDuo is not liable for damages arising from interruptions, errors, or misuse of the site by third parties.',
            'terms.h2_6': '6. External links',
            'terms.p_6': 'The site may contain links to third-party sites. NexaDuo does not control and is not responsible for the content or privacy practices of those sites.',
            'terms.h2_7': '7. Governing law',
            'terms.p_7': 'These Terms of Service are governed by the laws of the Federative Republic of Brazil. The courts of the District of Porto Alegre, RS, are elected to settle any disputes arising from this relationship, waiving any other, however privileged.',
            'terms.h2_8': '8. Changes to the terms',
            'terms.p_8': 'We may revise these Terms of Service at any time. The "last updated" date at the top of this page indicates when the most recent revision occurred. Continued use of the site after changes constitutes acceptance of the new terms.',
            'terms.h2_9': '9. Contact',
            'terms.p_9': 'For questions or requests related to these Terms of Service:'
        }
    };

    // A statically translated page (e.g. /en/) declares its language on <html data-lang-fixed>.
    function fixedLang() {
        var f = document.documentElement.getAttribute('data-lang-fixed');
        return SUPPORTED.indexOf(f) !== -1 ? f : null;
    }

    function resolveLang() {
        if (fixedLang()) return fixedLang();
        var stored = null;
        try {
            stored = localStorage.getItem(STORAGE_KEY);
        } catch (e) { /* storage blocked */ }
        if (SUPPORTED.indexOf(stored) !== -1) return stored;

        var nav = (navigator.language || navigator.userLanguage || '').toLowerCase();
        // pt* -> pt-BR ; en* -> en ; anything else -> pt-BR fallback
        return nav.indexOf('en') === 0 ? 'en' : 'pt';
    }

    function translate(lang, key) {
        var table = DICT[lang] || DICT.pt;
        if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
        if (Object.prototype.hasOwnProperty.call(DICT.pt, key)) return DICT.pt[key];
        return null;
    }

    function applyContent(lang) {
        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var val = translate(lang, el.getAttribute('data-i18n'));
            if (val == null) return;
            if (el.tagName === 'TITLE') {
                el.textContent = val;
            } else {
                el.innerHTML = val;
            }
        });
    }

    function applyAttributes(lang) {
        document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
            el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
                var idx = pair.indexOf(':');
                if (idx === -1) return;
                var attr = pair.slice(0, idx).trim();
                var key = pair.slice(idx + 1).trim();
                if (!attr || !key) return;
                var val = translate(lang, key);
                if (val != null) el.setAttribute(attr, val);
            });
        });
    }

    function updateSwitchUI(lang) {
        document.querySelectorAll('.lang-btn').forEach(function (btn) {
            var pressed = btn.getAttribute('data-lang') === lang;
            btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
            btn.classList.toggle('active', pressed);
        });
    }

    function apply(lang) {
        applyContent(lang);
        applyAttributes(lang);
        document.documentElement.lang = HTML_LANG[lang] || HTML_LANG.pt;
        updateSwitchUI(lang);
    }

    function setLanguage(lang, persist) {
        if (SUPPORTED.indexOf(lang) === -1) lang = 'pt';
        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, lang);
            } catch (e) { /* storage blocked */ }
        }
        apply(lang);
    }

    function wireSwitch() {
        document.querySelectorAll('.lang-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var target = btn.getAttribute('data-lang');
                var fixed = fixedLang();
                if (fixed && target !== fixed) {
                    // Statically translated pages: / is pt-BR and /en/ is English.
                    window.location.assign(target === 'en' ? '/en/' : '/');
                    return;
                }
                setLanguage(target, true);
            });
        });
    }

    function init() {
        wireSwitch();
        setLanguage(resolveLang(), false);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Exposed for debugging and tests.
    window.NexaDuoI18n = { setLanguage: setLanguage, resolveLang: resolveLang, dict: DICT };
})();
