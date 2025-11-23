import * as kv from "./kv_store.tsx";

// Script to seed initial data for testing - Based on database.js structure
export async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Seed Companies (empresas) - from CSV data
    const companies = [
      { id: 'company-1', name: 'Nintendo', founded: '1889', description: 'Gigante japonesa dos videogames', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-2', name: 'Valve', founded: '1996', description: 'Criadores do Steam e Half-Life', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-3', name: 'CD Projekt Red', founded: '1994', description: 'The Witcher e Cyberpunk', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-4', name: 'Rockstar Games', founded: '1998', description: 'GTA e Red Dead Redemption', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-5', name: 'Mojang', founded: '2009', description: 'Criadores do Minecraft', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-6', name: 'ConcernedApe', founded: '2011', description: 'Desenvolvedor indie de Stardew Valley', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-7', name: 'Innersloth', founded: '2015', description: 'Criadores de Among Us', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-8', name: 'Dumativa', founded: '2020', description: 'Desenvolvedora indie brasileira', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-9', name: 'Guerrilla Games', founded: '2000', description: 'Desenvolvedora de Horizon', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-10', name: 'FromSoftware', founded: '1986', description: 'Criadores de Dark Souls e Elden Ring', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-11', name: 'Infinity Ward', founded: '2002', description: 'Desenvolvedora de Call of Duty', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-12', name: 'Bethesda Game Studios', founded: '2001', description: 'Criadores de Skyrim e Fallout', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-13', name: 'Capcom', founded: '1979', description: 'Resident Evil e Street Fighter', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-14', name: 'Atlus', founded: '1986', description: 'Persona e Shin Megami Tensei', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() },
      { id: 'company-15', name: 'Ryu Ga Gotoku Studio', founded: '2011', description: 'Desenvolvedora da série Yakuza', games: 0, revenue: 'R$ 0', createdAt: new Date().toISOString() }
    ];

    for (const company of companies) {
      await kv.set(`companies:${company.id}`, company);
    }
    console.log('✓ Companies seeded');

    // Seed Categories (categorias) - from CSV data
    const categories = [
      { id: 'category-1', name: 'RPG', description: 'Role Playing Games - Jogos de interpretação de papéis', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-2', name: 'Ação', description: 'Jogos de ação e aventura repletos de adrenalina', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-3', name: 'Aventura', description: 'Explore mundos incríveis e histórias envolventes', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-4', name: 'Sandbox', description: 'Jogos de construção e criatividade livre', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-5', name: 'Simulação', description: 'Simule experiências realistas e criativas', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-6', name: 'Puzzle', description: 'Desafios de lógica e quebra-cabeças', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-7', name: 'VR', description: 'Experiências de realidade virtual imersivas', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-8', name: 'Social', description: 'Jogos multiplayer sociais', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-9', name: 'Plataforma', description: 'Saltos e desafios de plataforma', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-10', name: 'Tiro', description: 'FPS e jogos de tiro em geral', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-11', name: 'Horror', description: 'Terror e suspense arrepiante', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-12', name: 'Estratégia', description: 'Jogos que desafiam sua capacidade de planejamento', games: 0, active: true, createdAt: new Date().toISOString() },
      { id: 'category-13', name: 'Indie', description: 'Jogos independentes criativos e inovadores', games: 0, active: true, createdAt: new Date().toISOString() }
    ];

    for (const category of categories) {
      await kv.set(`categories:${category.id}`, category);
    }
    console.log('✓ Categories seeded');

    // Seed Games (jogos) - from CSV file
    const games = [
      {
        id: 'game-1',
        name: 'The Witcher 3: Wild Hunt',
        ano: 2015,
        price: 59.99,
        description: 'Um RPG de mundo aberto aclamado pela crítica.',
        fk_empresa: 'company-3', // CD Projekt Red
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=450&fit=crop',
        features: ['Mundo aberto vasto', 'História envolvente', 'Escolhas significativas', 'Gráficos impressionantes'],
        rating: 4.9,
        sales: 50000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-2',
        name: 'Grand Theft Auto V',
        ano: 2013,
        price: 29.99,
        description: 'Um jogo de ação e aventura em mundo aberto.',
        fk_empresa: 'company-4', // Rockstar Games
        fk_categoria: 'category-2', // Ação
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=450&fit=crop',
        features: ['Mundo aberto gigante', 'Três protagonistas', 'Online multiplayer', 'Missões variadas'],
        rating: 4.8,
        sales: 75000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-3',
        name: 'Red Dead Redemption 2',
        ano: 2018,
        price: 59.99,
        description: 'Um épico de faroeste da Rockstar Games.',
        fk_empresa: 'company-4', // Rockstar Games
        fk_categoria: 'category-2', // Ação
        image: 'figma:asset/2f0f4beb5d24faa70c4cc72153beea2f0fae7d47.png',
        features: ['Narrativa cinematográfica', 'Mundo realista', 'Detalhes impressionantes', 'Modo online'],
        rating: 4.9,
        sales: 60000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-4',
        name: 'The Legend of Zelda: Breath of the Wild',
        ano: 2017,
        price: 59.99,
        description: 'Um jogo de ação e aventura com um vasto mundo para explorar.',
        fk_empresa: 'company-1', // Nintendo
        fk_categoria: 'category-3', // Aventura
        image: 'https://images.unsplash.com/photo-1625314887424-9f190599bd56?w=800&h=450&fit=crop',
        features: ['Exploração livre', 'Física interativa', 'Mundo aberto', 'Puzzles criativos'],
        rating: 4.9,
        sales: 45000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 110 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-5',
        name: 'Minecraft',
        ano: 2011,
        price: 26.95,
        description: 'Um jogo sandbox onde você pode construir qualquer coisa que imaginar.',
        fk_empresa: 'company-5', // Mojang
        fk_categoria: 'category-4', // Sandbox
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800&h=450&fit=crop',
        features: ['Criatividade infinita', 'Multiplayer', 'Sobrevivência', 'Redstone'],
        rating: 4.8,
        sales: 100000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-6',
        name: 'Stardew Valley',
        ano: 2016,
        price: 14.99,
        description: 'Um RPG de simulação de fazenda.',
        fk_empresa: 'company-6', // ConcernedApe
        fk_categoria: 'category-5', // Simulação
        image: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&h=450&fit=crop',
        features: ['Fazenda relaxante', 'Relacionamentos', 'Crafting', 'Exploração'],
        rating: 4.7,
        sales: 35000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-7',
        name: 'Portal 2',
        ano: 2011,
        price: 9.99,
        description: 'Um jogo de quebra-cabeça em primeira pessoa.',
        fk_empresa: 'company-2', // Valve
        fk_categoria: 'category-6', // Puzzle
        image: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=800&h=450&fit=crop',
        features: ['Puzzles inteligentes', 'Modo cooperativo', 'Humor único', 'Física criativa'],
        rating: 4.9,
        sales: 40000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 160 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-8',
        name: 'Half-Life: Alyx',
        ano: 2020,
        price: 59.99,
        description: 'Um jogo de realidade virtual que se passa entre os eventos de Half-Life e Half-Life 2.',
        fk_empresa: 'company-2', // Valve
        fk_categoria: 'category-7', // VR
        image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=800&h=450&fit=crop',
        features: ['VR imersivo', 'Gráficos incríveis', 'História envolvente', 'Física realista'],
        rating: 4.9,
        sales: 20000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-9',
        name: 'Cyberpunk 2077',
        ano: 2020,
        price: 59.99,
        description: 'Um RPG de ação e aventura em mundo aberto da CD Projekt Red.',
        fk_empresa: 'company-3', // CD Projekt Red
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1543844481-52e5d6b93760?w=800&h=450&fit=crop',
        features: ['Night City', 'Customização profunda', 'História ramificada', 'Ray tracing'],
        rating: 4.5,
        sales: 45000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-10',
        name: 'Among Us',
        ano: 2018,
        price: 4.99,
        description: 'Um jogo de dedução social multiplayer online.',
        fk_empresa: 'company-7', // Innersloth
        fk_categoria: 'category-8', // Social
        image: 'https://images.unsplash.com/photo-1614294148960-9aa740632a87?w=800&h=450&fit=crop',
        features: ['Multiplayer social', 'Dedução', 'Simples e divertido', 'Cross-platform'],
        rating: 4.3,
        sales: 80000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-11',
        name: 'A Lenda do Herói',
        ano: 2016,
        price: 59.99,
        description: 'Jogo de aventura e quebra-cabeça.',
        fk_empresa: 'company-8', // Dumativa
        fk_categoria: 'category-9', // Plataforma
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&h=450&fit=crop',
        features: ['Desenvolvedor brasileiro', 'Plataforma 2D', 'Puzzles desafiadores', 'Arte única'],
        rating: 4.2,
        sales: 5000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 95 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-12',
        name: 'Enigma do Medo',
        ano: 2024,
        price: 79.99,
        description: 'Jogo de aventura e quebra-cabeça de terror.',
        fk_empresa: 'company-8', // Dumativa
        fk_categoria: 'category-6', // Puzzle
        image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&h=450&fit=crop',
        features: ['Terror psicológico', 'Desenvolvedor brasileiro', 'Puzzles complexos', 'Atmosfera tensa'],
        rating: 4.4,
        sales: 8000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-13',
        name: 'Horizon Zero Dawn',
        ano: 2017,
        price: 49.99,
        description: 'RPG de ação em um mundo pós-apocalíptico.',
        fk_empresa: 'company-9', // Guerrilla Games
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1583043244938-752c8488b158?w=800&h=450&fit=crop',
        features: ['Mundo pós-apocalíptico', 'Dinossauros robóticos', 'História épica', 'Combate tático'],
        rating: 4.7,
        sales: 38000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 105 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-14',
        name: 'Bloodborne',
        ano: 2015,
        price: 19.99,
        description: 'RPG de ação sombrio e desafiador.',
        fk_empresa: 'company-10', // FromSoftware
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=800&h=450&fit=crop',
        features: ['Combate desafiador', 'Horror gótico', 'Boss fights épicas', 'Atmosfera sombria'],
        rating: 4.8,
        sales: 30000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 125 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-15',
        name: 'Call of Duty: Modern Warfare',
        ano: 2019,
        price: 59.99,
        description: 'Jogo de tiro em primeira pessoa.',
        fk_empresa: 'company-11', // Infinity Ward
        fk_categoria: 'category-10', // Tiro
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=450&fit=crop',
        features: ['FPS moderno', 'Multiplayer competitivo', 'Campanha intensa', 'Gráficos realistas'],
        rating: 4.5,
        sales: 55000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-16',
        name: 'Sekiro: Shadows Die Twice',
        ano: 2019,
        price: 59.99,
        description: 'Jogo de ação e aventura com combate intenso.',
        fk_empresa: 'company-10', // FromSoftware
        fk_categoria: 'category-2', // Ação
        image: 'https://images.unsplash.com/photo-1580234811497-9df7fd2f357e?w=800&h=450&fit=crop',
        features: ['Combate preciso', 'Japão feudal', 'Dificuldade alta', 'Sistema de parry'],
        rating: 4.8,
        sales: 35000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 80 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-17',
        name: 'The Elder Scrolls V: Skyrim',
        ano: 2011,
        price: 39.99,
        description: 'RPG de mundo aberto com dragões e magia.',
        fk_empresa: 'company-12', // Bethesda Game Studios
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1614732414444-096e5f1122d5?w=800&h=450&fit=crop',
        features: ['Mundo aberto massivo', 'Magia e dragões', 'Centenas de quests', 'Mods ilimitados'],
        rating: 4.7,
        sales: 65000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 170 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-18',
        name: 'Fallout 4',
        ano: 2015,
        price: 29.99,
        description: 'RPG de mundo aberto em um cenário pós-apocalíptico.',
        fk_empresa: 'company-12', // Bethesda Game Studios
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=450&fit=crop',
        features: ['Pós-apocalipse', 'Construção de bases', 'Escolhas morais', 'Exploração'],
        rating: 4.5,
        sales: 48000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 115 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-19',
        name: 'Resident Evil 7: Biohazard',
        ano: 2017,
        price: 19.99,
        description: 'Jogo de terror de sobrevivência em primeira pessoa.',
        fk_empresa: 'company-13', // Capcom
        fk_categoria: 'category-11', // Horror
        image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&h=450&fit=crop',
        features: ['Terror de sobrevivência', 'Primeira pessoa', 'Atmosfera tensa', 'VR support'],
        rating: 4.6,
        sales: 28000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 108 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-20',
        name: 'Monster Hunter: World',
        ano: 2018,
        price: 29.99,
        description: 'RPG de ação onde você caça monstros gigantes.',
        fk_empresa: 'company-13', // Capcom
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=450&fit=crop',
        features: ['Caça cooperativa', 'Monstros gigantes', 'Crafting profundo', 'Multiplayer'],
        rating: 4.7,
        sales: 42000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 92 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-21',
        name: 'Persona 5 Royal',
        ano: 2019,
        price: 59.99,
        description: 'RPG estiloso com elementos de simulação social.',
        fk_empresa: 'company-14', // Atlus
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=800&h=450&fit=crop',
        features: ['JRPG único', 'Simulação social', 'Estilo visual incrível', 'História profunda'],
        rating: 4.9,
        sales: 32000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 78 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'game-22',
        name: 'Yakuza: Like a Dragon',
        ano: 2020,
        price: 59.99,
        description: 'RPG baseado em turnos com uma história cativante.',
        fk_empresa: 'company-15', // Ryu Ga Gotoku Studio
        fk_categoria: 'category-1', // RPG
        image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&h=450&fit=crop',
        features: ['Combate por turnos', 'História dramática', 'Japão urbano', 'Mini-games'],
        rating: 4.6,
        sales: 25000,
        reviews: [],
        status: 'Ativo',
        createdAt: new Date(Date.now() - 68 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    for (const game of games) {
      await kv.set(`games:${game.id}`, game);
    }
    console.log('✓ Games seeded');

    console.log('Database seeding completed successfully!');
    return { success: true, message: 'Database seeded successfully' };
  } catch (error) {
    console.error('Error seeding database:', error);
    return { success: false, error: 'Failed to seed database' };
  }
}
