// Listas do juiz automático do Stop. Cada categoria é uma string com os
// itens separados por "|". O juiz ignora maiúsculas, acentos, hífens e
// espaços, e aceita plural. Se uma palavra certa estiver faltando, é só
// acrescentar aqui (ou deixar a família aprovar na votação: vira regra da casa).
const STOP_PALAVRAS = {
  animal:
    "Abelha|Abutre|Alce|Albatroz|Alpaca|Anaconda|Anchova|Andorinha|Anta|Antílope|Anu|Aranha|Arara|Ararajuba|Arraia|Asno|Atum|Avestruz|Ave|Azulão|Águia|Água-viva|" +
    "Babuíno|Bacalhau|Bagre|Baleia|Barata|Barracuda|Besouro|Bem-te-vi|Beija-flor|Bezerro|Bicho-preguiça|Bicho-da-seda|Bisão|Bode|Boi|Boto|Borboleta|Búfalo|Burro|Bugio|Búzio|Bacurau|Baiacu|Besugo|Beluga|" +
    "Cabra|Cabrito|Cachorro|Cacatua|Cágado|Calango|Camaleão|Camarão|Camelo|Camundongo|Canário|Cangambá|Canguru|Capivara|Caracol|Caramujo|Caranguejo|Carneiro|Carpa|Carrapato|Castor|Cavalo|Cavalo-marinho|Cegonha|Centopeia|Chimpanzé|Chinchila|Cigarra|Cisne|Coala|Cobra|Codorna|Coelho|Coruja|Corvo|Crocodilo|Cupim|Cutia|Cão|Cervo|Chacal|Chita|Cachalote|Corça|Corrupião|Curió|Carcará|Cascavel|Cavalo-marinho|Cateto|Cordeiro|Cotia|Condor|Cobaia|Cuíca|Cação|" +
    "Dinossauro|Dromedário|Doninha|Dourado|Dragão-de-komodo|Diabo-da-tasmânia|Dingo|" +
    "Égua|Elefante|Ema|Enguia|Escorpião|Esquilo|Estrela-do-mar|Esponja|Espadarte|Enchova|Escaravelho|" +
    "Faisão|Falcão|Flamingo|Foca|Formiga|Frango|Furão|Fuinha|Filhote|" +
    "Gafanhoto|Gaivota|Galinha|Galo|Gambá|Ganso|Garça|Gato|Gavião|Gazela|Gazela|Gibão|Girafa|Gnu|Golfinho|Gorila|Grilo|Guaxinim|Guepardo|Gralha|Gaturamo|Garoupa|Girino|" +
    "Hamster|Hiena|Hipopótamo|Hadoque|" +
    "Iguana|Impala|Inhambu|Iaque|" +
    "Jabuti|Jacaré|Jaguar|Jaguatirica|Javali|Jararaca|Jiboia|Joaninha|Jumento|Jacu|Jandaia|Jaçanã|Jegue|João-de-barro|Juriti|" +
    "Lagarta|Lagartixa|Lagarto|Lagosta|Lampreia|Leão|Leão-marinho|Lebre|Leitão|Lemure|Leopardo|Lesma|Lhama|Libélula|Lince|Lobo|Lobo-guará|Louva-a-deus|Lula|Lontra|Linguado|" +
    "Macaco|Mamute|Mandril|Mariposa|Marreco|Marimbondo|Minhoca|Mico|Mico-leão-dourado|Morcego|Mosca|Mosquito|Mula|Mexilhão|Marta|Maritaca|Merluza|Moreia|Mangusto|Mutum|Muriçoca|Mergulhão|Marisco|Morsa|" +
    "Narval|Naja|Neon|" +
    "Onça|Orangotango|Orca|Ornitorrinco|Ostra|Ouriço|Ovelha|Ouriço-do-mar|Ocapi|" +
    "Paca|Panda|Pantera|Papagaio|Pardal|Pato|Pavão|Peixe|Peixe-boi|Pelicano|Percevejo|Periquito|Perdiz|Peru|Pica-pau|Pinguim|Piolho|Piranha|Pirarucu|Polvo|Pombo|Pônei|Porco|Porco-espinho|Preá|Preguiça|Puma|Pulga|Pacu|Pintassilgo|Pintinho|Potro|Pirilampo|Perereca|Pernilongo|Pescada|Pitbull|Poodle|" +
    "Quati|Quero-quero|" +
    "Raposa|Rato|Rena|Rinoceronte|Rouxinol|Robalo|Rã|Riquixá|" +
    "Sabiá|Salamandra|Salmão|Sanguessuga|Sapo|Sardinha|Sagui|Seriema|Serpente|Siri|Suricato|Sucuri|Surubim|Sabiá|Sanhaço|Saracura|Sardinha|" +
    "Tamanduá|Tatu|Tartaruga|Texugo|Tigre|Tilápia|Toupeira|Touro|Tubarão|Tucano|Traíra|Tambaqui|Tico-tico|Tatu-bola|Tiziu|Tainha|Tracajá|Truta|Tsé-tsé|Tuiuiú|" +
    "Urso|Urubu|Urso-polar|Urutau|Uirapuru|Unicórnio|" +
    "Vaca|Vaga-lume|Veado|Vespa|Víbora|Vira-lata|Vison|" +
    "Xexéu|Xaréu|Xoloitzcuintle|" +
    "Zebra|Zebu|Zangão|Zorrilho",

  comida:
    "Abacate|Abacaxi|Abóbora|Abobrinha|Açaí|Acarajé|Acelga|Agrião|Alface|Alho|Almôndega|Ameixa|Amendoim|Amora|Arroz|Arroz-doce|Aspargo|Atum|Azeitona|Alcachofra|Amêndoa|Angu|Aipim|Alfajor|Avelã|Aveia|Abará|Arroz-carreteiro|Ambrosia|Alcaparra|Acerola|Alcatra|Azeite|" +
    "Bacalhau|Bacon|Baião de dois|Banana|Batata|Batata-doce|Batata frita|Baunilha|Berinjela|Beterraba|Bife|Biscoito|Bolacha|Bolo|Bombom|Brigadeiro|Brócolis|Bruschetta|Burrito|Beijinho|Bisteca|Bolinho de chuva|Bolinho de bacalhau|Brownie|Baguete|Bala|Banana split|Bobó de camarão|Broa|Buchada|Bem-casado|Biscoito de polvilho|Bauru|" +
    "Cajá|Caju|Cacau|Café|Camarão|Canjica|Canjiquinha|Canelone|Caqui|Carambola|Carne|Carne-seca|Cebola|Cenoura|Cereja|Cheesecake|Chocolate|Chuchu|Churrasco|Churros|Cocada|Coco|Couve|Couve-flor|Coxinha|Croissant|Cupcake|Cuscuz|Caldo verde|Cupuaçu|Curau|Chiclete|Cebolinha|Cogumelo|Costela|Cachorro-quente|Carpaccio|Ceviche|Creme|Crepe|Croquete|Cappuccino|Coalhada|Cordeiro|Cuca|Cereal|Caldo de cana|Cação|" +
    "Damasco|Doce de leite|Donut|Dobradinha|Dourado|Dadinho de tapioca|" +
    "Empada|Empadão|Enroladinho|Ervilha|Escondidinho|Esfirra|Espaguete|Espetinho|Espinafre|Estrogonofe|Estrogonofe de frango|Empanada|Erva-doce|Escarola|" +
    "Farofa|Feijão|Feijoada|Feijão tropeiro|Figo|Filé|Filé mignon|Framboesa|Frango|Frango assado|Fondue|Fubá|Fígado|Fettuccine|Focaccia|Fruta-do-conde|Frutos do mar|Filé de peixe|" +
    "Gelatina|Geleia|Goiaba|Goiabada|Graviola|Granola|Grão-de-bico|Guaraná|Gengibre|Gnocchi|Guacamole|Galinhada|Gema|Gorgonzola|" +
    "Hambúrguer|Homus|Hot dog|" +
    "Inhame|Iogurte|Iscas de fígado|" +
    "Jabuticaba|Jaca|Jiló|Jambo|Jerimum|Jujuba|Jamelão|" +
    "Kiwi|Ketchup|Kibe|" +
    "Lagosta|Laranja|Lasanha|Leite|Leite condensado|Lentilha|Lichia|Limão|Linguiça|Lombo|Lula|Lámen|Lamen|Lombinho|Lanche|" +
    "Maçã|Macarrão|Macarronada|Maionese|Mamão|Mandioca|Mandioquinha|Manga|Manjar|Manteiga|Maracujá|Marmelada|Medalhão|Mel|Melancia|Melão|Milho|Mingau|Miojo|Mortadela|Morango|Moqueca|Mousse|Muçarela|Mussarela|Muffin|Maxixe|Mexerica|Mostarda|Mangaba|Macaxeira|Maniçoba|Marshmallow|Merengue|Milk-shake|Misto-quente|Mocotó|" +
    "Nabo|Nectarina|Nhoque|Noz|Nozes|Nuggets|Nachos|Nêspera|Nutella|" +
    "Omelete|Ovo|Ovo frito|Orégano|Ostra|Ovo de Páscoa|" +
    "Paçoca|Palmito|Pamonha|Panqueca|Pão|Pão de queijo|Pão de mel|Pão francês|Pastel|Pé de moleque|Peixe|Pepino|Pera|Pêssego|Pequi|Pernil|Peru|Pimenta|Pimentão|Pipoca|Pirão|Pitanga|Pitaya|Pizza|Polenta|Presunto|Pudim|Purê|Picanha|Picolé|Pavê|Pinhão|Paella|Panetone|Pão de ló|Petit gâteau|Pinha|Polvo|Patê|Picadinho|Queijo quente|Pururuca|Parmegiana|" +
    "Queijo|Quibe|Quindim|Quiabo|Quirera|Quentão|Quiche|Queijadinha|Quinoa|" +
    "Rabanada|Rabanete|Rapadura|Ravióli|Repolho|Requeijão|Risoto|Romã|Rosca|Rosbife|Rúcula|Rocambole|Rondelli|Rapadura|" +
    "Salada|Salame|Salaminho|Salmão|Salsicha|Salgadinho|Sanduíche|Sardinha|Sashimi|Sorvete|Sopa|Sushi|Suflê|Suco|Sagu|Sonho|Siri|Strogonoff|Sequilho|Sarapatel|Salpicão|Sfiha|Shimeji|Sapoti|Seriguela|" +
    "Tacacá|Taco|Tainha|Tangerina|Tapioca|Tâmara|Temaki|Tomate|Torta|Torrada|Torresmo|Torta de limão|Toucinho|Tutu|Trufa|Tropeiro|Tiramisu|Tabule|Tilápia|Truta|Tofu|Tucupi|Tremoço|" +
    "Uva|Umbu|Uva-passa|" +
    "Vagem|Vatapá|Vinagrete|Virado à paulista|Vitamina|Vieira|" +
    "Waffle|Wrap|" +
    "Xinxim de galinha|Xerém|Xis|X-burguer|X-salada|X-tudo|Xarope|" +
    "Yakisoba|" +
    "Zimbro|Zabaione",

  cor:
    "Abóbora|Açafrão|Água-marinha|Ameixa|Amarelo|Âmbar|Ametista|Anil|Areia|Azul|Azul-marinho|Azul-celeste|Azul-turquesa|Azul-royal|Azul-bebê|Azul-petróleo|Alaranjado|Avermelhado|Amarelado|Azulado|Acinzentado|Aço|" +
    "Bege|Berinjela|Bordô|Branco|Bronze|Bege-claro|Borgonha|Bronzeado|" +
    "Caqui|Caramelo|Carmim|Carmesim|Castanho|Celeste|Cereja|Champanhe|Chocolate|Chumbo|Ciano|Cinza|Cinzento|Cobre|Coral|Creme|Cáqui|Cor-de-rosa|Cobalto|Cappuccino|Café|" +
    "Dourado|Damasco|" +
    "Escarlate|Esmeralda|Esverdeado|Encarnado|" +
    "Ferrugem|Fúcsia|Fumê|Framboesa|" +
    "Gelo|Grafite|Grená|Goiaba|" +
    "Índigo|Incolor|" +
    "Jade|Jambo|" +
    "Laranja|Lavanda|Lilás|Limão|Lima|" +
    "Magenta|Malva|Marfim|Marrom|Mostarda|Musgo|Mogno|Menta|Mel|" +
    "Negro|Neve|Nude|Níquel|" +
    "Ocre|Oliva|Ouro|Off-white|Opala|" +
    "Pardo|Pérola|Pêssego|Petróleo|Pink|Prata|Prateado|Preto|Púrpura|Palha|Pistache|" +
    "Rosa|Rosado|Roxo|Rubi|Ruivo|Rosê|Rosa-choque|" +
    "Safira|Salmão|Sépia|Siena|Sangue|" +
    "Terracota|Tijolo|Turquesa|Telha|Tangerina|Terra|" +
    "Uva|Ultramarino|Urucum|" +
    "Verde|Verde-limão|Verde-musgo|Verde-água|Verde-oliva|Verde-bandeira|Vermelho|Vinho|Violeta|Vermelhão|Verde-claro|Verde-escuro|" +
    "Zinco|Zircônio",

  cep:
    // Estados, capitais e cidades do Brasil
    "Acre|Alagoas|Amapá|Amazonas|Bahia|Ceará|Distrito Federal|Espírito Santo|Goiás|Maranhão|Mato Grosso|Mato Grosso do Sul|Minas Gerais|Pará|Paraíba|Paraná|Pernambuco|Piauí|Rio de Janeiro|Rio Grande do Norte|Rio Grande do Sul|Rondônia|Roraima|Santa Catarina|São Paulo|Sergipe|Tocantins|" +
    "Aracaju|Belém|Belo Horizonte|Boa Vista|Brasília|Campo Grande|Cuiabá|Curitiba|Florianópolis|Fortaleza|Goiânia|João Pessoa|Macapá|Maceió|Manaus|Natal|Palmas|Porto Alegre|Porto Velho|Recife|Rio Branco|Salvador|São Luís|Teresina|Vitória|" +
    "Americana|Anápolis|Angra dos Reis|Aparecida|Araçatuba|Araraquara|Araras|Arapiraca|Atibaia|Bauru|Balneário Camboriú|Barretos|Barueri|Betim|Blumenau|Bragança Paulista|Búzios|Cabo Frio|Campinas|Campina Grande|Campos do Jordão|Campos dos Goytacazes|Canoas|Caruaru|Cascavel|Caxias do Sul|Chapecó|Contagem|Cotia|Cubatão|Diadema|Divinópolis|Dourados|Duque de Caxias|Embu|Feira de Santana|Foz do Iguaçu|Franca|Garanhuns|Gramado|Guarapari|Guarujá|Guarulhos|Holambra|Ilhabela|Ilhéus|Imperatriz|Indaiatuba|Ipatinga|Itabuna|Itajaí|Itapetininga|Itu|Jaboatão dos Guararapes|Jacareí|Jaraguá do Sul|Jundiaí|Juiz de Fora|Joinville|Juazeiro|Juazeiro do Norte|Jericoacoara|Limeira|Londrina|Lages|Macaé|Marília|Maringá|Mauá|Mogi das Cruzes|Mogi Mirim|Montes Claros|Mossoró|Niterói|Nova Iguaçu|Novo Hamburgo|Olinda|Osasco|Ouro Preto|Paraty|Parnaíba|Passo Fundo|Pelotas|Petrolina|Petrópolis|Piracicaba|Poços de Caldas|Ponta Grossa|Porto Seguro|Praia Grande|Presidente Prudente|Resende|Ribeirão Preto|Rio Claro|Rio Verde|Santa Maria|Santarém|Santo André|Santos|São Bernardo do Campo|São Caetano do Sul|São Carlos|São José|São José dos Campos|São José do Rio Preto|São Vicente|Serra|Sobral|Sorocaba|Suzano|Taubaté|Teresópolis|Taboão da Serra|Uberaba|Uberlândia|Ubatuba|Valinhos|Várzea Grande|Vila Velha|Vinhedo|Volta Redonda|Votorantim|Xique-Xique|Xanxerê|Xapuri|Zé Doca|Quixadá|Queimados|Quixeramobim|" +
    // Países
    "Afeganistão|África do Sul|Albânia|Alemanha|Andorra|Angola|Arábia Saudita|Argélia|Argentina|Armênia|Austrália|Áustria|Azerbaijão|Bahamas|Bangladesh|Barbados|Bélgica|Belize|Benin|Bielorrússia|Bolívia|Bósnia|Botsuana|Brasil|Bulgária|Burkina Faso|Burundi|Butão|Cabo Verde|Camarões|Camboja|Canadá|Catar|Cazaquistão|Chade|Chile|China|Chipre|Colômbia|Congo|Coreia do Norte|Coreia do Sul|Costa do Marfim|Costa Rica|Croácia|Cuba|Dinamarca|Djibuti|Dominica|Egito|El Salvador|Emirados Árabes|Equador|Eritreia|Escócia|Eslováquia|Eslovênia|Espanha|Estados Unidos|Estônia|Etiópia|Fiji|Filipinas|Finlândia|França|Gabão|Gâmbia|Gana|Geórgia|Grécia|Groenlândia|Guatemala|Guiana|Guiana Francesa|Guiné|Guiné-Bissau|Haiti|Holanda|Honduras|Hungria|Iêmen|Índia|Indonésia|Inglaterra|Irã|Iraque|Irlanda|Islândia|Israel|Itália|Jamaica|Japão|Jordânia|Kosovo|Kuwait|Laos|Letônia|Líbano|Libéria|Líbia|Liechtenstein|Lituânia|Luxemburgo|Macedônia|Madagascar|Malásia|Malawi|Maldivas|Mali|Malta|Marrocos|Mauritânia|México|Moçambique|Moldávia|Mônaco|Mongólia|Montenegro|Myanmar|Namíbia|Nepal|Nicarágua|Níger|Nigéria|Noruega|Nova Zelândia|Omã|Países Baixos|País de Gales|Palestina|Panamá|Papua-Nova Guiné|Paquistão|Paraguai|Peru|Polônia|Porto Rico|Portugal|Quênia|Quirguistão|Reino Unido|República Dominicana|República Tcheca|Romênia|Ruanda|Rússia|Samoa|San Marino|Senegal|Serra Leoa|Sérvia|Singapura|Síria|Somália|Sri Lanka|Suazilândia|Sudão|Suécia|Suíça|Suriname|Tailândia|Taiwan|Tanzânia|Tajiquistão|Timor-Leste|Togo|Tonga|Trinidad e Tobago|Tunísia|Turcomenistão|Turquia|Tuvalu|Ucrânia|Uganda|Uruguai|Uzbequistão|Vanuatu|Vaticano|Venezuela|Vietnã|Zâmbia|Zimbábue|" +
    // Cidades e regiões do mundo
    "Abu Dhabi|Acapulco|Amsterdã|Atenas|Atlanta|Assunção|Auckland|Bagdá|Bangkok|Barcelona|Berlim|Bogotá|Bombaim|Boston|Bruxelas|Budapeste|Buenos Aires|Cairo|Cancún|Caracas|Cartagena|Casablanca|Chicago|Cidade do Cabo|Cidade do México|Copenhague|Dallas|Damasco|Detroit|Doha|Dubai|Dublin|Denver|Edimburgo|Florença|Frankfurt|Genebra|Havana|Hong Kong|Honolulu|Houston|Istambul|Jerusalém|Johanesburgo|Kiev|La Paz|Las Vegas|Lima|Lisboa|Liverpool|Londres|Los Angeles|Luanda|Lyon|Madri|Manchester|Marselha|Medellín|Melbourne|Miami|Milão|Montevidéu|Montreal|Moscou|Munique|Mumbai|Nápoles|Nova Délhi|Nova Orleans|Nova York|Nice|Orlando|Osaka|Oslo|Ottawa|Paris|Pequim|Porto|Praga|Punta Cana|Quito|Roma|Roterdã|Santiago|São Francisco|São Petersburgo|Seattle|Seul|Sevilha|Sydney|Tóquio|Toronto|Turim|Valência|Vancouver|Varsóvia|Veneza|Viena|Washington|Xangai|Xangri-lá|Zurique|Zagreb|Quebec|Queensland|Québec|Ushuaia|Utah|Texas|Flórida|Califórnia|Havaí|Nova Jersey|Ohio|Oregon|Alasca|Arizona|Nevada|Kentucky|Kansas|Virgínia|Yorkshire|Sicília|Toscana|Bretanha|Normandia|Patagônia|Sibéria|Amazônia|Pantanal|Nordeste|Europa|Ásia|África|América|Oceania|Antártida",

  time:
    // Brasil
    "ABC|América Mineiro|América|América-RN|Athletico Paranaense|Atlético Paranaense|Atlético Mineiro|Atlético Goianiense|Atlético-MG|Atlético-PR|Atlético-GO|Avaí|Bahia|Botafogo|Botafogo-SP|Botafogo-PB|Bragantino|Red Bull Bragantino|Brasil de Pelotas|Brasiliense|Bangu|Boa Esporte|CRB|CSA|Ceará|Chapecoense|Corinthians|Coritiba|Criciúma|Cruzeiro|Cuiabá|Confiança|Ferroviária|Ferroviário|Figueirense|Flamengo|Fluminense|Fortaleza|Goiás|Grêmio|Guarani|Internacional|Ituano|Juventude|Joinville|Juventus|Londrina|Madureira|Mirassol|Náutico|Novorizontino|Operário|Olaria|Palmeiras|Paraná|Paysandu|Ponte Preta|Portuguesa|Remo|River|Sampaio Corrêa|Santa Cruz|Santos|São Paulo|São Caetano|Sport|Sport Recife|Tombense|Treze|Tupi|Vasco|Vasco da Gama|Vila Nova|Vitória|Volta Redonda|Xavante|XV de Piracicaba|XV de Jaú|Ypiranga|Fast Clube|Manaus|Nacional|Campinense|Sergipe|Moto Club|Tuna Luso|Águia de Marabá|Ibis|Inter de Limeira|Santo André|São Bento|Oeste|Noroeste|Marília|Paulista|Rio Branco|Vitória da Conquista|Jacuipense|Altos|Parnahyba|Sousa|Anápolis|Aparecidense|Caxias|Esportivo|Pelotas|Ceilândia|Gama|Brusque|Hercílio Luz|Metropolitano|Marcílio Dias|Maringá|Cianorte|Cascavel|Azuriz|Retrô|Central|Salgueiro|Ypiranga de Erechim|Sampaio|Amazonas|Princesa do Solimões|" +
    // Futebol do mundo
    "Ajax|Arsenal|Aston Villa|Atalanta|Atlético de Madrid|Athletic Bilbao|Barcelona|Bayern de Munique|Bayer Leverkusen|Benfica|Betis|Boca Juniors|Borussia Dortmund|Borussia Mönchengladbach|Brighton|Bournemouth|Brentford|Burnley|Celtic|Chelsea|Colo-Colo|Crystal Palace|Cerro Porteño|Deportivo La Coruña|Everton|Estudiantes|Eintracht Frankfurt|Feyenoord|Fenerbahçe|Fiorentina|Fulham|Galatasaray|Genoa|Girona|Independiente|Inter de Milão|Inter Miami|Juventus|Lazio|Leeds|Leicester|Lille|Liverpool|Lyon|Manchester City|Manchester United|Marseille|Olympique de Marseille|Milan|Monaco|Napoli|Newcastle|Nottingham Forest|Nacional|Olimpia|Peñarol|Porto|PSV|Paris Saint-Germain|PSG|Rangers|Real Madrid|Real Sociedad|River Plate|Roma|Racing|Red Bull Salzburg|RB Leipzig|Sevilla|Sporting|Schalke|Shakhtar|Southampton|Tottenham|Torino|Udinese|Universidad de Chile|Valencia|Villarreal|Vélez Sarsfield|West Ham|Wolverhampton|Werder Bremen|Wolfsburg|Zenit|Zaragoza|Young Boys|Al-Hilal|Al-Nassr|Al-Ittihad|LA Galaxy|Querétaro|Club América|Chivas|Tigres|Monterrey|Cruz Azul|Pumas|Quilmes|Lanús|San Lorenzo|Huracán|Talleres|Rosario Central|Newell's Old Boys|Emelec|Barcelona de Guayaquil|LDU|Independiente del Valle|Atlético Nacional|Millonarios|América de Cali|Alianza Lima|Universitario|Sporting Cristal|Bolívar|The Strongest|Libertad|Danubio|Defensor|Universidad Católica|Dínamo de Kiev|Olympiacos|Panathinaikos|Besiktas|Basel|Anderlecht|Club Brugge|Braga|Vitória de Guimarães|Steaua Bucareste|Estrela Vermelha|Partizan|Dínamo Zagreb|Sparta Praga|Slavia Praga|Legia Varsóvia|CSKA Moscou|Spartak Moscou|Lokomotiv|Hamburgo|Stuttgart|Hertha Berlim|Colônia|Union Berlin|Freiburg|Mainz|Hoffenheim|Espanyol|Celta de Vigo|Osasuna|Getafe|Málaga|Mallorca|Las Palmas|Rayo Vallecano|Alavés|Cádiz|Granada|Bologna|Sampdoria|Parma|Sassuolo|Cagliari|Empoli|Verona|Palermo|Lecce|Nantes|Bordeaux|Saint-Étienne|Rennes|Lens|Nice|Toulouse|Montpellier|Strasbourg|Reims|Sunderland|Middlesbrough|Norwich|Watford|Wigan|Sheffield United|Sheffield Wednesday|Queens Park Rangers|Stoke City|Swansea|Cardiff|Ipswich|Luton|" +
    // NBA
    "Atlanta Hawks|Boston Celtics|Brooklyn Nets|Charlotte Hornets|Chicago Bulls|Cleveland Cavaliers|Dallas Mavericks|Denver Nuggets|Detroit Pistons|Golden State Warriors|Houston Rockets|Indiana Pacers|Los Angeles Clippers|Los Angeles Lakers|Memphis Grizzlies|Miami Heat|Milwaukee Bucks|Minnesota Timberwolves|New Orleans Pelicans|New York Knicks|Oklahoma City Thunder|Orlando Magic|Philadelphia 76ers|Phoenix Suns|Portland Trail Blazers|Sacramento Kings|San Antonio Spurs|Toronto Raptors|Utah Jazz|Washington Wizards|Hawks|Celtics|Nets|Hornets|Bulls|Cavaliers|Mavericks|Nuggets|Pistons|Warriors|Rockets|Pacers|Clippers|Lakers|Grizzlies|Heat|Bucks|Timberwolves|Pelicans|Knicks|Thunder|Magic|76ers|Suns|Trail Blazers|Kings|Spurs|Raptors|Jazz|Wizards|Seattle SuperSonics|Harlem Globetrotters|Franca Basquete|" +
    // NFL
    "Arizona Cardinals|Atlanta Falcons|Baltimore Ravens|Buffalo Bills|Carolina Panthers|Chicago Bears|Cincinnati Bengals|Cleveland Browns|Dallas Cowboys|Denver Broncos|Detroit Lions|Green Bay Packers|Houston Texans|Indianapolis Colts|Jacksonville Jaguars|Kansas City Chiefs|Las Vegas Raiders|Los Angeles Chargers|Los Angeles Rams|Miami Dolphins|Minnesota Vikings|New England Patriots|New Orleans Saints|New York Giants|New York Jets|Philadelphia Eagles|Pittsburgh Steelers|San Francisco 49ers|Seattle Seahawks|Tampa Bay Buccaneers|Tennessee Titans|Washington Commanders|Cardinals|Falcons|Ravens|Bills|Panthers|Bears|Bengals|Browns|Cowboys|Broncos|Lions|Packers|Texans|Colts|Jaguars|Chiefs|Raiders|Chargers|Rams|Dolphins|Vikings|Patriots|Saints|Giants|Jets|Eagles|Steelers|49ers|Seahawks|Buccaneers|Titans|Commanders|" +
    // Beisebol, hóquei e outros
    "New York Yankees|Boston Red Sox|Los Angeles Dodgers|Chicago Cubs|Yankees|Red Sox|Dodgers|Cubs|Toronto Blue Jays|Houston Astros|Montreal Canadiens|Toronto Maple Leafs|Chicago Blackhawks|Sada Cruzeiro|Minas Tênis Clube|Osasco Vôlei|Praia Clube|Flamengo Basquete|Sesi Franca|Seleção Brasileira",

  objeto:
    "Abajur|Abridor|Agenda|Agulha|Alfinete|Alicate|Almofada|Anel|Antena|Apito|Aquário|Arco|Armário|Aspirador|Avental|Agasalho|Álbum|Algema|Ampulheta|Apontador|Aparelho|Arame|Arquivo|Assadeira|Atlas|Aliança|Ancinho|Andador|Aparador|Aquecedor|Ar-condicionado|" +
    "Bacia|Balança|Balde|Balão|Banco|Bandeja|Banheira|Baralho|Barbante|Barraca|Bateria|Batom|Baú|Bengala|Berço|Bexiga|Bicicleta|Binóculo|Biombo|Bisnaga|Bloco|Bola|Bolsa|Boné|Boneca|Borracha|Botão|Bota|Brinco|Broche|Bule|Bumerangue|Bússola|Bandeira|Baqueta|Barril|Bastão|Batedeira|Bebedouro|Bermuda|Bibelô|Bijuteria|Bilhete|Biquíni|Blusa|Bobina|Bolinha|Bombril|Bracelete|Brinquedo|Buzina|Bule|" +
    "Cabide|Cachimbo|Cadeado|Cadeira|Caderno|Café|Caixa|Calça|Calculadora|Calendário|Cama|Câmera|Caminhão|Camiseta|Camisa|Caneca|Caneta|Canivete|Canudo|Capacete|Capa|Carimbo|Carregador|Carrinho|Carro|Carteira|Casaco|Castiçal|Cesto|Cesta|Chapéu|Chave|Chaveiro|Chinelo|Chupeta|Chuveiro|Cinto|Cinzeiro|Clipe|Cobertor|Colar|Colchão|Colher|Computador|Concha|Controle|Copo|Corda|Corrente|Cortina|Cotonete|Cofre|Cola|Coador|Colete|Computador|Cone|Coroa|Cravo|Cueca|Cuia|Cutelo|Cabo|Cadarço|Caixote|Cálice|Cama elástica|Caneleira|Cantil|Carteira|Cavalete|Celular|Cerca|Cimento|Cinta|Cofrinho|Cômoda|" +
    "Dado|Dardo|Despertador|Dedal|Desentupidor|Diário|Dicionário|Disco|Dominó|Drone|Ducha|Durex|DVD|Diadema|Diamante|Detergente|Desodorante|Disjuntor|" +
    "Edredom|Elástico|Enxada|Escada|Escova|Escova de dentes|Escorredor|Escrivaninha|Escumadeira|Esmalte|Espada|Espanador|Espátula|Espelho|Esponja|Estante|Estetoscópio|Estilingue|Estojo|Extintor|Envelope|Embalagem|Enfeite|Esquadro|Estátua|Esteira|Esteto|Etiqueta|Escudo|Espeto|Estilete|" +
    "Faca|Fantasia|Farol|Ferro|Ferro de passar|Fita|Fivela|Flauta|Fogão|Fone|Fone de ouvido|Forno|Fósforo|Frigideira|Funil|Furadeira|Fralda|Fechadura|Ficha|Filtro|Fita métrica|Flecha|Folha|Fornalha|Freezer|Fruteira|Fuzil|" +
    "Gaiola|Galocha|Garfo|Garrafa|Garrafa térmica|Gaveta|Geladeira|Gibi|Giz|Globo|Gorro|Grampeador|Gravata|Guarda-chuva|Guarda-roupa|Guitarra|Guardanapo|Gancho|Gangorra|Gargantilha|Grampo|Grelha|Guidão|Gamela|Garrafão|Gesso|Gel|Gilete|" +
    "Harpa|Hidrante|Hélice|Haltere|Headphone|HD|" +
    "Ímã|Impressora|Incenso|Isqueiro|Iphone|Iogurteira|Isopor|" +
    "Jaqueta|Janela|Jarra|Jarro|Joia|Jornal|Jogo|Joystick|Jaleco|Jangada|Jipe|" +
    "Kit|Kimono|" +
    "Lâmpada|Lanterna|Lápis|Lapiseira|Laço|Lata|Lençol|Lenço|Leque|Liquidificador|Livro|Lixa|Lixeira|Lousa|Luneta|Luva|Laptop|Lupa|Lustre|Lancheira|Laço|Leiteira|Lima|Limpador|Lona|" +
    "Maçaneta|Machado|Mala|Mamadeira|Mangueira|Manta|Máquina|Marreta|Martelo|Máscara|Meia|Mesa|Micro-ondas|Microfone|Mochila|Moeda|Moedor|Moldura|Monitor|Mouse|Móvel|Mola|Mapa|Maquiagem|Marcador|Marionete|Medalha|Megafone|Microscópio|Mixer|Moletom|Mural|" +
    "Navalha|Notebook|Novelo|Ninho|Náilon|" +
    "Óculos|Ombreira|Orelhão|Órgão|Ovo|Organizador|" +
    "Pá|Palito|Panela|Pano|Papel|Para-brisa|Para-choque|Para-raios|Parafuso|Patins|Pedra|Peneira|Pente|Perfume|Peteca|Piano|Pião|Picareta|Pilha|Pincel|Pinça|Pipa|Pires|Placa|Plástico|Pneu|Poltrona|Porta|Porta-retrato|Pote|Prato|Pregador|Prego|Prateleira|Pulseira|Puff|Pandeiro|Papagaio|Pasta|Pantufa|Pé de cabra|Pedal|Pendrive|Persiana|Pia|Pijama|Pistola|Pochete|Pomada|Porta-joias|Prancha|Presilha|Pulseira|" +
    "Quadro|Quebra-cabeça|Quimono|Quadro-negro|Queijeira|" +
    "Rádio|Raquete|Rastelo|Ralador|Rede|Régua|Relógio|Remo|Revista|Rodo|Roupa|Rolha|Rolo|Roda|Robô|Rede de pesca|Regador|Revólver|Rifle|Rímel|Roleta|Roteador|" +
    "Sabonete|Saca-rolhas|Saco|Sacola|Saia|Saleiro|Sandália|Sapato|Secador|Serrote|Serra|Sino|Skate|Sofá|Sombrinha|Sutiã|Sacolinha|Salto|Sapatilha|Seringa|Shampoo|Smartphone|Sobretudo|Sorveteira|Suéter|Suporte|Sacarolha|" +
    "Tablet|Talher|Tambor|Tampa|Tanque|Tapete|Teclado|Telefone|Telescópio|Televisão|Telha|Tênis|Termômetro|Tesoura|Tijolo|Tinta|Toalha|Torneira|Torradeira|Touca|Trave|Travesseiro|Trena|Triângulo|Trombone|Trompete|Tupperware|TV|Taça|Tábua|Talco|Tamanco|Tampinha|Tiara|Tigela|Tobogã|Tornozeleira|Trator|Trenó|Tripé|Trompa|Troféu|Tubo|" +
    "Ukulele|Urna|Unha postiça|Uniforme|Utensílio|" +
    "Vara|Vara de pescar|Vaso|Vassoura|Vela|Ventilador|Vestido|Videogame|Vidro|Violão|Violino|Viseira|Vinil|Volante|Varal|Vasilha|Velcro|" +
    "Xadrez|Xale|Xampu|Xícara|Xilofone|Xerox|" +
    "Zíper|Zabumba",

  sogra:
    "Abelhuda|Abençoada|Abusada|Acolhedora|Adorável|Afetuosa|Agitada|Agradável|Alegre|Altiva|Amável|Amiga|Amorosa|Antipática|Arrogante|Atenciosa|Atrapalhada|Atrevida|Autoritária|Avarenta|Azeda|Azarada|Adorada|Apressada|Animada|Ansiosa|Astuta|Aventureira|" +
    "Baixinha|Bacana|Barraqueira|Baranga|Bisbilhoteira|Bagunceira|Barulhenta|Bela|Birrenta|Boa|Boazinha|Bondosa|Bonita|Brava|Brincalhona|Briguenta|Bruxa|Burra|Bem-humorada|Bocuda|Boba|Bravíssima|" +
    "Calma|Caprichosa|Carente|Carinhosa|Chata|Charmosa|Chique|Chorona|Ciumenta|Cuidadosa|Curiosa|Corajosa|Cozinheira|Cheirosa|Cabeçuda|Cativante|Cafona|Caridosa|Complicada|Compreensiva|Controladora|Criativa|Cruel|Culta|" +
    "Dedicada|Delicada|Desbocada|Desconfiada|Divertida|Doce|Doida|Dorminhoca|Dramática|Desastrada|Desligada|Distraída|Dengosa|Debochada|Decidida|Detalhista|Difícil|Discreta|Dona de casa|" +
    "Educada|Elegante|Escandalosa|Encrenqueira|Engraçada|Enjoada|Esperta|Estressada|Exagerada|Exigente|Excêntrica|Enxerida|Esquisita|Esnobe|Espaçosa|Estourada|Enrolada|Emotiva|Esforçada|Espalhafatosa|Especial|Extrovertida|" +
    "Falante|Falsa|Fuxiqueira|Faladeira|Faladeira|Famosa|Fascinante|Feia|Feliz|Fiel|Fina|Fofa|Fofoqueira|Forte|Folgada|Fresca|Fria|Fogosa|Fútil|Furiosa|Formidável|Franca|Fanática|" +
    "Generosa|Gentil|Gorda|Gulosa|Grossa|Grosseira|Gananciosa|Gastadeira|Gente boa|Gostosa|Grudenta|Graciosa|Gritona|Gaiata|" +
    "Habilidosa|Histérica|Honesta|Humilde|Hilária|Hipócrita|Hospitaleira|Herege|Heroína|" +
    "Idosa|Ignorante|Implicante|Impaciente|Incrível|Inteligente|Interesseira|Intrometida|Irritante|Insuportável|Invejosa|Inocente|Imprevisível|Indecisa|Independente|Inesquecível|Ingênua|Irônica|Irresistível|" +
    "Jeitosa|Jovem|Justa|Jararaca|Jovial|Jururu|" +
    "Legal|Leal|Lenta|Lerda|Linda|Louca|Lutadora|Linguaruda|Livre|Lamentosa|Levada|" +
    "Magra|Maldosa|Malvada|Mandona|Mansa|Maravilhosa|Medrosa|Meiga|Mentirosa|Mesquinha|Metida|Miserável|Mimada|Mal-humorada|Malandra|Maluca|Manhosa|Marrenta|Madura|Maternal|Moderna|Modesta|" +
    "Nervosa|Nojenta|Normal|Noveleira|Nova|Negativa|Namoradeira|Neurótica|" +
    "Obediente|Orgulhosa|Otimista|Ousada|Organizada|Observadora|Odiosa|" +
    "Paciente|Pão-dura|Perfeita|Perigosa|Pessimista|Pirada|Poderosa|Preguiçosa|Prestativa|Preocupada|Pentelha|Protetora|Perua|Pilantra|Pacata|Palpiteira|Paranoica|Perfeccionista|Persistente|Pidona|" +
    "Querida|Quieta|Quente|Queixosa|Quadrada|Querendona|" +
    "Radiante|Rabugenta|Rancorosa|Resmungona|Rica|Rígida|Risonha|Romântica|Ranzinza|Religiosa|Reclamona|Respeitosa|Ruim|Ríspida|Rápida|Realista|Reservada|" +
    "Safada|Sábia|Sapeca|Saudável|Sensata|Sensível|Séria|Simpática|Sincera|Sorridente|Sovina|Sonsa|Sorrateira|Sossegada|Solteira|Supersticiosa|Sem noção|Sedutora|Serena|Severa|Surtada|Sofisticada|" +
    "Tagarela|Teimosa|Terrível|Tímida|Tranquila|Trabalhadora|Tonta|Tirana|Travessa|Traiçoeira|Trambiqueira|Tradicional|Tristonha|Triste|" +
    "Única|Útil|Ultrapassada|Urgente|Uó|Ousada|" +
    "Vaidosa|Valente|Velha|Vibrante|Vingativa|Vitoriosa|Vivida|Vida loka|Virtuosa|Veloz|Venenosa|Verdadeira|" +
    "Xereta|Xarope|Xucra|Xodó|" +
    "Zangada|Zelosa|Zen|Zoada|Zoeira|Zureta",

  nome:
    "Abel|Abigail|Ada|Adão|Adélia|Adriana|Adriano|Afonso|Agnes|Aída|Alan|Alana|Alberto|Alessandra|Alessandro|Alex|Alexandra|Alexandre|Alice|Alícia|Aline|Alfredo|Álvaro|Amanda|Amélia|Ana|Ana Clara|Ana Júlia|Ana Luiza|Anderson|André|Andrea|Andreia|Andressa|Ângela|Angélica|Anita|Antônia|Antônio|Arthur|Artur|Augusto|Aurora|Ariel|Armando|Arnaldo|Aurélio|Ayrton|Alberto|Adalberto|Adelaide|Agatha|Ágata|Agenor|Alaor|Alcides|Alzira|Aparecida|Aristides|Arlete|Assis|Átila|Aurélia|Adriele|Allan|Anabela|Anastácia|Ariane|Arlindo|" +
    "Barbara|Bárbara|Beatriz|Benedito|Benjamin|Bento|Bernardo|Betina|Bianca|Breno|Bruna|Bruno|Benício|Bia|Brenda|Brenno|Baltazar|Basílio|Bartolomeu|Beto|Berenice|Bete|Brígida|Branca|Bené|Benedita|" +
    "Caio|Camila|Carla|Carlos|Carol|Carolina|Caroline|Cássio|Catarina|Cauã|Cecília|Célia|Celso|César|Cíntia|Cícero|Cícera|Clara|Clarice|Cláudia|Cláudio|Cleber|Cristiane|Cristiano|Cristina|Cristóvão|Caetano|Calebe|Camilo|Carmem|Carmen|Cássia|Celina|Charles|Clarissa|Cleide|Cleusa|Conceição|Cora|Cosme|Cibele|Cida|Cirilo|Clóvis|Cristian|Cleiton|" +
    "Daiane|Daniel|Daniela|Danilo|Dante|Davi|David|Débora|Denis|Denise|Diana|Diego|Diogo|Dirceu|Djalma|Domingos|Dora|Douglas|Dulce|Dalva|Damião|Darci|Dário|Deise|Deborah|Dênis|Dilma|Dimas|Dinah|Dione|Dirce|Donato|Doralice|Durval|Dudu|Duda|Dafne|" +
    "Edgar|Edite|Edson|Eduarda|Eduardo|Elaine|Elias|Eliana|Eliane|Elisa|Elisabete|Eloá|Eloísa|Emanuel|Emanuele|Emília|Emílio|Enzo|Érica|Erick|Ernesto|Estela|Ester|Eva|Evandro|Evelyn|Ezequiel|Edna|Edilson|Edmundo|Elis|Elton|Elza|Emerson|Enrico|Enzo Gabriel|Estevão|Eugênia|Eugênio|Eunice|Euclides|Everton|Élcio|Ednaldo|Elen|Eliseu|Elvis|Esmeralda|Eurico|" +
    "Fabiana|Fábio|Fabíola|Fabrício|Fátima|Felipe|Felícia|Fernanda|Fernando|Filipe|Flávia|Flávio|Francisca|Francisco|Frederico|Fausto|Filomena|Flora|Florência|Franco|Fúlvio|Francine|Frida|" +
    "Gabriel|Gabriela|Gabriele|Gael|Geraldo|Gerson|Giovana|Giovanna|Gilberto|Gilmar|Gilson|Gisele|Glória|Graça|Graziela|Guilherme|Gustavo|Gael|George|Geovana|Gertrudes|Gil|Gildo|Gioconda|Giulia|Glauco|Gláucia|Gonçalo|Gregório|Greice|Guido|Gumercindo|Gaspar|" +
    "Hadassa|Heitor|Helena|Hélio|Henrique|Heloísa|Herbert|Hugo|Humberto|Hélen|Heloise|Hermes|Hilda|Homero|Horácio|Hortência|Haroldo|Hamilton|" +
    "Iago|Iara|Igor|Inácio|Inês|Iracema|Irene|Íris|Isaac|Isabel|Isabela|Isabella|Isadora|Isaías|Ismael|Israel|Ítalo|Ivan|Ivana|Ivete|Ivone|Ícaro|Ilda|Ingrid|Iolanda|Irineu|Isis|Ivo|Iasmin|" +
    "Jacó|Jaime|Janaína|Jaqueline|Jean|Jefferson|Jéssica|Joana|Joaquim|João|João Pedro|João Miguel|Joel|Jonas|Jonathan|Jordana|Jorge|José|Josefa|Josias|Josué|Juan|Júlia|Juliana|Juliano|Júlio|Juliete|Jussara|Jader|Jandira|Jane|Jânio|Jeferson|Jenifer|Jô|Joice|Jordão|Josiane|Jovana|Judite|Jurandir|" +
    "Kaio|Karen|Karina|Kátia|Kauã|Kelly|Kevin|Kléber|" +
    "Laís|Lara|Larissa|Laura|Lauro|Lavínia|Lázaro|Leandro|Leila|Leonardo|Leonor|Letícia|Lia|Lídia|Lígia|Lilian|Lívia|Lorena|Lorenzo|Luan|Luana|Lucas|Lúcia|Luciana|Luciano|Lúcio|Luís|Luiz|Luísa|Luiza|Lurdes|Leo|Léa|Leda|Leonel|Levi|Liana|Lindomar|Lino|Lourdes|Lourenço|Lucélia|Luna|Lucrécia|Ludmila|Lupita|" +
    "Madalena|Maitê|Manuel|Manuela|Marcela|Marcelo|Márcia|Marcos|Margarida|Maria|Maria Clara|Maria Eduarda|Maria Luiza|Mariana|Marina|Mário|Marisa|Marlene|Marta|Mateus|Matheus|Maurício|Mauro|Mayara|Melissa|Michele|Miguel|Milena|Mirela|Miriam|Moisés|Mônica|Murilo|Manoel|Maíra|Marcos|Margô|Maristela|Marilda|Marli|Matilde|Maximiliano|Micaela|Milton|Mirian|Moacir|Morgana|" +
    "Nádia|Natália|Natan|Nathalia|Nelson|Nicolas|Nicole|Nilton|Nina|Noé|Norma|Nair|Neide|Neusa|Nestor|Neymar|Nilo|Nivaldo|Noêmia|Norberto|Nubia|" +
    "Olga|Olívia|Orlando|Oscar|Osmar|Osvaldo|Otávio|Odete|Odair|Olavo|Ofélia|Oliver|Onofre|Oriana|Otto|" +
    "Pablo|Pamela|Patrícia|Paula|Paulo|Pedro|Pietra|Pietro|Poliana|Priscila|Paloma|Pâmela|Pascoal|Penélope|Péricles|Pérola|Pitty|Plínio|" +
    "Quésia|Quitéria|Quintino|Quirino|" +
    "Rafael|Rafaela|Raimundo|Raquel|Raul|Rebeca|Regina|Reinaldo|Renan|Renata|Renato|Ricardo|Rita|Roberta|Roberto|Rodolfo|Rodrigo|Rogério|Romeu|Rosa|Rosana|Rose|Rubens|Ruth|Rui|Rayane|Régis|Reginaldo|Rivaldo|Romário|Ronaldo|Rosângela|Rosemeire|Rosimeire|Rômulo|Roseli|Rúbia|" +
    "Sabrina|Salete|Samanta|Samara|Samuel|Sandra|Sara|Sarah|Saulo|Sebastião|Sérgio|Severino|Silas|Silvana|Sílvia|Silvio|Simone|Sofia|Sônia|Stefany|Suelen|Suzana|Samira|Sandro|Selma|Serena|Sheila|Sidney|Silvano|Sirlene|Solange|Sueli|" +
    "Tadeu|Taís|Talita|Tânia|Tatiana|Tatiane|Telma|Teodoro|Teresa|Thaís|Thiago|Tiago|Tito|Tomás|Tereza|Thomas|Túlio|Tarcísio|Teobaldo|Theo|Téo|" +
    "Úrsula|Ubirajara|Ulisses|Uriel|Umberto|Urbano|" +
    "Valdir|Valentina|Valéria|Valter|Vanessa|Vânia|Vera|Verônica|Vicente|Victor|Vinícius|Violeta|Virgínia|Vitor|Vitória|Viviane|Vagner|Valdemar|Valmir|Vilma|Vivian|Volnei|" +
    "Wagner|Wanda|Washington|Wellington|Wesley|William|Wilson|Walter|Wanderley|" +
    "Xavier|Ximena|Xuxa|Xandão|Xande|" +
    "Yara|Yasmin|Yuri|Yolanda|" +
    "Zacarias|Zaqueu|Zeca|Zélia|Zezé|Zilda|Zuleica|Zulmira|Zé|Zenaide|Zoraide|Zélio|Zezão|Zenilda",

  cantorAtor:
    "Adele|Adriana Calcanhotto|Agnaldo Timóteo|Alceu Valença|Alcione|Alexandre Pires|Ana Carolina|Ana Castela|Angela Ro Ro|Anitta|Alok|Arlindo Cruz|Antônio Fagundes|Adriana Esteves|Alexandre Nero|Angelina Jolie|Anne Hathaway|Al Pacino|Arnold Schwarzenegger|Ariana Grande|Avril Lavigne|Alanis Morissette|Aline Barros|Amado Batista|Almir Sater|Adam Sandler|Antonio Banderas|Ary Fontoura|" +
    "Belo|Beth Carvalho|Beyoncé|Bruno Mars|Bruno Gagliasso|Britney Spears|Bob Marley|Bon Jovi|Brad Pitt|Bruna Marquezine|Billie Eilish|Bell Marques|Bruce Willis|Bono|Bryan Adams|Benito di Paula|Bruno e Marrone|Barões da Pisadinha|Baby do Brasil|Belchior|" +
    "Caetano Veloso|Cazuza|Chico Buarque|Cássia Eller|Claudia Leitte|Chitãozinho e Xororó|César Menotti e Fabiano|Cristiano Araújo|Cauã Reymond|Carolina Dieckmann|Cláudia Raia|Celine Dion|Chris Brown|Coldplay|Charlie Brown Jr|Chorão|Clara Nunes|Cartola|Chay Suede|Camila Pitanga|Cameron Diaz|Cate Blanchett|Chris Evans|Chris Hemsworth|Cher|Chaves|Chapolin|Calcinha Preta|Capital Inicial|Carlinhos Brown|Clarice Falcão|Chiquinha Gonzaga|" +
    "Daniela Mercury|Djavan|Diogo Nogueira|Dudu Nobre|Demi Lovato|Dua Lipa|Drake|David Bowie|Denzel Washington|Di Caprio|Dinho Ouro Preto|Dominguinhos|Dira Paes|Debora Falabella|Débora Secco|Deborah Secco|Daniel|Dwayne Johnson|Diego Luna|" +
    "Elis Regina|Erasmo Carlos|Elba Ramalho|Elton John|Eminem|Ed Sheeran|Eduardo Costa|Ed Motta|Elvis Presley|Emma Watson|Emma Stone|Eddie Murphy|Eliana|Eduardo Moscovis|Ellen Pompeo|Evaldo Braga|Elza Soares|Emicida|" +
    "Fábio Jr|Fagner|Fafá de Belém|Fernanda Montenegro|Fernanda Torres|Fausto Silva|Faustão|Filipe Ret|Frank Sinatra|Freddie Mercury|Fernando e Sorocaba|Fiuk|Felipe Araújo|Fábio Assunção|Flávia Alessandra|Frejat|Fernanda Abreu|" +
    "Gal Costa|Gilberto Gil|Gusttavo Lima|Gloria Groove|Glória Pires|Grazi Massafera|George Michael|George Clooney|Gaby Amarantos|Guilherme Arantes|Gabriel o Pensador|Gonzaguinha|Gian e Giovani|Gloria Menezes|Gretchen|Guns N' Roses|Gerard Butler|" +
    "Henrique e Juliano|Hebe Camargo|Harry Styles|Hugh Jackman|Hugo e Guilherme|Humberto Gessinger|Halle Berry|Hermeto Pascoal|Harrison Ford|Heath Ledger|" +
    "Ivete Sangalo|Iza|Ivan Lins|Isis Valverde|Ingrid Guimarães|Iggy Azalea|Isabella Fiorentino|Irene Ravache|Ísis Valverde|" +
    "Jorge e Mateus|Jorge Ben Jor|Jorge Ben|Joelma|João Gomes|Jão|Jota Quest|Justin Bieber|Jennifer Lopez|Johnny Depp|Julia Roberts|Juliana Paes|Jô Soares|Joel Santana|João Gilberto|Jair Rodrigues|Jerry Adriani|Jim Carrey|Jackie Chan|Jennifer Aniston|Jason Momoa|Jamie Foxx|Juliette|Jessica Alba|Jorge Aragão|Joe Jonas|John Lennon|Jamelão|Jeneci|" +
    "Kelly Key|Katy Perry|Kanye West|Keanu Reeves|Kate Winslet|Kevin Costner|Kevinho|Karol Conká|Kell Smith|Kid Abelha|" +
    "Ludmilla|Luan Santana|Lulu Santos|Leonardo|Lady Gaga|Lázaro Ramos|Lima Duarte|Lucas Lucco|Léo Santana|Lauana Prado|Lexa|Liniker|Luiza Sonza|Luísa Sonza|Lenine|Lobão|Leandro e Leonardo|Leonardo DiCaprio|Luciano Huck|Lupicínio Rodrigues|Lionel Richie|Lana Del Rey|Lily Collins|Lulu|Luiz Gonzaga|Legião Urbana|" +
    "Marília Mendonça|Milton Nascimento|Maria Bethânia|Marisa Monte|Michael Jackson|Madonna|Mariah Carey|Mumuzinho|Matheus e Kauan|Maiara e Maraisa|MC Kevinho|Maluma|Marina Sena|Manu Gavassi|Malu Mader|Marcos Palmeira|Mateus Solano|Meryl Streep|Morgan Freeman|Matt Damon|Mr. Catra|Mano Brown|Marcelo D2|Mamonas Assassinas|Michel Teló|Mc Livinho|Murilo Benício|Maitê Proença|Miley Cyrus|Metallica|" +
    "Naiara Azevedo|Nando Reis|Ney Matogrosso|Negra Li|Nicole Kidman|Nicolas Cage|Natalie Portman|Nelson Gonçalves|Nelson Cavaquinho|Naldo|Nx Zero|Netinho|Nathalia Dill|Nanda Costa|Nego do Borel|Natiruts|Noel Rosa|Nirvana|" +
    "Oswaldo Montenegro|Orlando Silva|Olivia Rodrigo|Owen Wilson|Oasis|Otto|Olodum|" +
    "Preta Gil|Paula Fernandes|Pabllo Vittar|Pitty|Péricles|Paulinho da Viola|Paralamas do Sucesso|Pedro e Thiago|Paulo Gustavo|Paolla Oliveira|Padre Fábio de Melo|Padre Marcelo Rossi|Pink|Prince|Paul McCartney|Pelé|Post Malone|Pixinguinha|Paulo Ricardo|Projota|" +
    "Queen|Quinteto Violado|" +
    "Roberto Carlos|Rita Lee|Raul Seixas|Rihanna|Renato Russo|Reginaldo Rossi|Roupa Nova|Rodrigo Santoro|Regina Casé|Reynaldo Gianecchini|Rodrigo Faro|Rick e Renner|Raça Negra|Racionais MCs|Rosalía|Robert Downey Jr|Robert Pattinson|Ryan Gosling|Ryan Reynolds|Russell Crowe|Rogério Skylab|Roberta Miranda|Rafa Kalimann|" +
    "Sandy|Sandy e Junior|Seu Jorge|Simone|Simone e Simaria|Sidney Magal|Shakira|Selena Gomez|Silvio Santos|Sérgio Reis|Sorriso Maroto|Skank|Sepultura|Simaria|Selton Mello|Susana Vieira|Suzana Vieira|Stênio Garcia|Sylvester Stallone|Scarlett Johansson|Sandra Bullock|Shawn Mendes|Snoop Dogg|Sting|Steve Aoki|Solange Almeida|Sampa Crew|" +
    "Tim Maia|Thiaguinho|Taylor Swift|Tom Jobim|Toquinho|Tony Ramos|Tatá Werneck|Thalía|Tom Cruise|Tom Hanks|Tom Holland|Titãs|Tiago Iorc|The Weeknd|Thaeme e Thiago|Tião Carreiro|Tiririca|Tarcísio Meira|Toni Garrido|Tribalistas|Tim Bernardes|" +
    "Vanessa da Mata|Vitor Kley|Vinícius de Moraes|Vintage Culture|Vera Fischer|Vanessa Giácomo|Victor e Leo|Vin Diesel|Vanusa|Vander Lee|Vanessa Camargo|Viola Davis|" +
    "Wesley Safadão|Whitney Houston|Will Smith|Wanessa Camargo|Wagner Moura|Wando|Waldick Soriano|Wilson Simonal|Wanderléa|Wanderley Cardoso|Whindersson Nunes|Will Ferrell|" +
    "Xuxa|Xanddy|Xand Avião|Xitãozinho|" +
    "Yasmin Brunet|Yuri Marçal|" +
    "Zeca Pagodinho|Zezé Di Camargo|Zezé di Camargo e Luciano|Zé Ramalho|Zé Neto e Cristiano|Zé Felipe|Zé Vaqueiro|Zeca Baleiro|Zélia Duncan|Zendaya|Zac Efron|Zé Geraldo",
};
