import type { Project } from '@/types';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const formatProjectContext = (project: Project): string => {
  const doubleSockets = project.sockets.filter(s => s.socketType === 'double').length;
  const singleSockets = project.sockets.filter(s => s.socketType === 'single').length;
  const ip44Sockets = project.sockets.filter(s => s.ipRating === 'IP44').length;
  const totalSockets = project.sockets.length;

  return `
--- KONTEXT AKTUÁLNÍHO PROJEKTU KROBCAD ---
Název projektu: ${project.name}
Použitá norma: ${project.settings.standard}
Výška stěn: ${project.settings.wallHeight} cm

Místnosti v projektu:
${project.rooms.length === 0 ? '- Žádné místnosti nejsou definovány' : project.rooms.map(r => `- ${r.name} (${r.area} m²)`).join('\n')}

Instalované prvky:
- Zdi/Stěny: ${project.walls.length}
- Dveře: ${project.doors.length}
- Okna: ${project.windows.length}
- Zásuvky celkem: ${totalSockets} (${singleSockets}x jednoduchá, ${doubleSockets}x dvojitá, ${ip44Sockets}x s krytím IP44)
- Vypínače/Spínače: ${project.switches.length}
- Světla: ${project.lights.length}
- Rozvaděče: ${project.distributors.length}
- Kabely: ${project.cables.length}
-----------------------------------------
`;
};

/**
 * Heuristic/Fallback generator to provide high-quality localized output instantly.
 */
export const getHeuristicAnalysis = (project: Project): string => {
  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Check kitchens
  const kitchen = project.rooms.find(r => r.name.toLowerCase().includes('kuch'));
  const kitchenSockets = project.sockets.filter(s => {
    // Basic heuristic: check if socket is near kitchen centroid or within bounds if room is selected
    return kitchen && project.rooms.length > 0; // simplifying for demo
  });

  if (project.rooms.length === 0) {
    warnings.push("V projektu nejsou definovány žádné místnosti. Pro přesnou analýzu zonace doporučujeme nakreslit místnosti.");
  }

  // Socket counts check
  if (project.rooms.length > 0 && project.sockets.length < project.rooms.length * 3) {
    suggestions.push("Počet zásuvek je poměrně nízký. Podle ČSN 33 2130 ed. 3 se doporučuje alespoň 3-5 zásuvek na standardní obytnou místnost.");
  }

  // Bathroom check
  const bathroom = project.rooms.find(r => r.name.toLowerCase().includes('koup') || r.name.toLowerCase().includes('wc'));
  if (bathroom) {
    const hasIp44 = project.sockets.some(s => s.ipRating === 'IP44');
    if (!hasIp44) {
      warnings.push("V koupelně/WC nebyly nalezeny žádné zásuvky s krytím IP44. Podle ČSN 33 2000-7-701 musí mít zásuvky v zóně 3 krytí alespoň IP44.");
    }
  }

  // Distributor check
  if (project.distributors.length === 0) {
    warnings.push("V projektu chybí elektrický rozvaděč. Každá instalace musí začínat v bytovém nebo domovním rozvaděči.");
  }

  return `### ⚡ Automatická revizní analýza (Demo režim)

Tato analýza byla vygenerována lokálním expertním systémem KrobCAD. Pro plnohodnotné využití pokročilé umělé inteligence s ohledem na specifické standardy zadejte svůj API klíč v menu.

---

#### ⚠️ Upozornění a revizní nálezy:
${warnings.length === 0 ? '- **Vše v pořádku:** Lokální heuristika nenašla žádné kritické chyby v základním osazení.' : warnings.map(w => `- ❌ ${w}`).join('\n')}

#### 💡 Doporučení pro optimalizaci:
${suggestions.length === 0 ? '- Navržený počet zásuvek a prvků odpovídá základním normativním minimům.' : suggestions.map(s => `- ⚡ ${s}`).join('\n')}

---

#### 📋 Doporučený revizní seznam (ČSN):
1. **Zásuvkové obvody:** Max. 10 zásuvek na jeden jistič 16A (max. příkon 3680 W).
2. **Koupelny:** Zásuvky musí být mimo zónu 0, 1 a 2, chráněny proudovým chráničem RCD s vybavovacím proudem $\\le 30\\text{ mA}$.
3. **Výšky osazení:** Vypínače standardně 105 cm od čisté podlahy, zásuvky 30 cm (střed přístroje).`;
};

export async function analyzeProjectWithAi(
  project: Project,
  provider: 'openai' | 'gemini' | 'claude' | 'deepseek',
  key: string
): Promise<string> {
  if (!key) {
    // Return high-quality heuristic fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getHeuristicAnalysis(project));
      }, 1000);
    });
  }

  const prompt = `Jsi přední český odborník na projektování elektroinstalací a revizní technik podle norem ČSN.
Proanalyzuj níže uvedené specifikace projektu a navržené přístroje z hlediska českých norem (např. ČSN 33 2130 ed. 3, ČSN 33 2000-7-701 pro koupelny).
Vygeneruj profesionální, strukturovaný posudek v češtině, který obsahuje:
1. Celkové zhodnocení návrhu.
2. Případné nedostatky, rizika nebo nesoulad s normami (např. chybějící IP44 v koupelně, nízký počet zásuvek v kuchyni, chybějící rozvaděč).
3. Konkrétní doporučení ke zlepšení (např. počet okruhů, dimenzování kabelů).

Formátuj výstup v krásném, přehledném Markdownu.

${formatProjectContext(project)}
`;

  try {
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Jsi zkušený český elektro projektant a revizní technik.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba API OpenAI: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content || 'Nepodařilo se vygenerovat analýzu.';
    } else if (provider === 'gemini') {
      // Gemini API
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { text: prompt }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.5
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba API Gemini: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text || 'Nepodařilo se vygenerovat analýzu.';
    } else if (provider === 'claude') {
      // Claude API
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 4000,
          system: 'Jsi zkušený český elektro projektant a revizní technik.',
          messages: [
            { role: 'user', content: prompt }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba API Claude: ${response.status}`);
      }

      const data = await response.json();
      return data.content[0].text || 'Nepodařilo se vygenerovat analýzu.';
    } else if (provider === 'deepseek') {
      // DeepSeek API using OpenAI compatible endpoint
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: 'Jsi zkušený český elektro projektant a revizní technik.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba API DeepSeek: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content || 'Nepodařilo se vygenerovat analýzu.';
    }
    return 'Nepodporovaný poskytovatel AI.';
  } catch (error: any) {
    console.error('AI API Call failed', error);
    const providerName = (() => {
      switch (provider) {
        case 'openai': return 'OpenAI';
        case 'gemini': return 'Google Gemini';
        case 'claude': return 'Anthropic Claude';
        case 'deepseek': return 'DeepSeek';
        default: return provider;
      }
    })();
    return `### ❌ Chyba při komunikaci s AI

Nepodařilo se spojit s poskytovatelem **${providerName}**. 
Detaily chyby: \`${error?.message || 'Neznámá chyba'}\`

Zkontrolujte prosím správnost zadaného API klíče a připojení k internetu. Níže je lokální analýza projektu:

---

${getHeuristicAnalysis(project)}`;
  }
}

export async function chatWithAi(
  project: Project,
  history: ChatMessage[],
  message: string,
  provider: 'openai' | 'gemini' | 'claude' | 'deepseek',
  key: string
): Promise<string> {
  if (!key) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const msgLower = message.toLowerCase();
        if (msgLower.includes('zásuvk') || msgLower.includes('zasuvk')) {
          resolve(`💡 **Odpověď asistenta (Demo):**
Podle normy **ČSN 33 2130 ed. 3** se zásuvky instalují následovně:
- Výška středu zásuvky je obvykle **30 cm** nad dokončenou podlahou (v obytných místnostech).
- V kuchyni nad pracovní plochou se zásuvky umísťují do výšky **115-120 cm** (spodní hrana rámečku min. 20 cm nad deskou).
- Na jeden zásuvkový obvod jištěný 16A jističem lze připojit **maximálně 10 zásuvkových vývodů** (dvojzásuvka se počítá jako jeden vývod).`);
        } else if (msgLower.includes('koupeln') || msgLower.includes('sprch') || msgLower.includes('van')) {
          resolve(`💡 **Odpověď asistenta (Demo):**
V koupelnách platí přísná bezpečnostní pravidla podle **ČSN 33 2000-7-701**:
- **Zóna 0 & 1:** Žádné vypínače ani zásuvky! Pouze certifikované spotřebiče s nízkým napětím SELV/PELV (např. sprchové čerpadlo) s krytím IPX7 / IPX5.
- **Zóna 2:** Lze umístit spínače na SELV/PELV obvody s napájením max 12V střídavých nebo 30V stejnosměrných. Zásuvky zde nesmí být. Krytí min IPX4.
- **Zóna 3 (mimo zóny):** Zásuvky a spínače jsou povoleny, pokud jsou chráněny proudovým chráničem RCD ($I_{\\Delta n} \\le 30\\text{ mA}$) nebo oddělovacím transformátorem.`);
        } else if (msgLower.includes('vypínač') || msgLower.includes('vypinac') || msgLower.includes('světl') || msgLower.includes('svetl')) {
          resolve(`💡 **Odpověď asistenta (Demo):**
Pro spínače a světelné obvody platí:
- Vypínače se standardně osazují do výšky **105 cm** od čisté podlahy u dveří na straně kliky (cca 10-15 cm od zárubně).
- Světelné obvody se jistí jističem max. 10A (kabel CYKY-J 3x1.5). Max. proud tekoucí obvodem nesmí překročit jmenovitý proud jističe.`);
        } else {
          resolve(`💡 **Odpověď asistenta (Demo):**
Jsem inteligentní elektro-asistent KrobCAD. 

Zeptejte se mě na specifické otázky ohledně elektroinstalace (např. *'zásuvky v kuchyni'*, *'zóny v koupelně'*, *'výšky vypínačů'*).

Pro plnohodnotné a neomezené odpovědi s využitím pokročilé neuronové sítě prosím **zadejte svůj API klíč** v menu **Projekt -> AI a API klíče**.`);
        }
      }, 800);
    });
  }

  const systemMessage = `Jsi špičkový český elektroprojektant a revizní technik KrobCAD.
Pomáháš uživateli s návrhem elektroinstalace v jeho 2D plánu. Odpovídej v češtině, odborně, přátelsky a stručně.
Vždy zohledňuj české státní normy ČSN (zejména ČSN 33 2130 ed. 3 a ČSN 33 2000-7-701).
Zde je aktuální stav uživatelova projektu pro kontext:
${formatProjectContext(project)}
`;

  try {
    if (provider === 'openai') {
      const messages = [
        { role: 'system' as const, content: systemMessage },
        ...history.map(msg => ({ role: msg.role === 'user' ? 'user' as const : 'assistant' as const, content: msg.content })),
        { role: 'user' as const, content: message }
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
          temperature: 0.6
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba OpenAI: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content || '';
    } else if (provider === 'gemini') {
      // Gemini chat
      const combinedHistoryText = history.map(msg => `${msg.role === 'user' ? 'Uživatel' : 'Asistent'}: ${msg.content}`).join('\n');
      const geminiPrompt = `${systemMessage}

Historie chatu:
${combinedHistoryText}

Nová zpráva od uživatele:
${message}

Odpověď asistenta:`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: geminiPrompt }]
            }
          ],
          generationConfig: {
            temperature: 0.6
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba Gemini: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text || '';
    } else if (provider === 'claude') {
      // Claude chat
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 4000,
          system: systemMessage,
          messages: [
            ...history.map(msg => ({ role: msg.role === 'user' ? 'user' as const : 'assistant' as const, content: msg.content })),
            { role: 'user', content: message }
          ],
          temperature: 0.6
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba Claude: ${response.status}`);
      }

      const data = await response.json();
      return data.content[0].text || '';
    } else if (provider === 'deepseek') {
      // DeepSeek chat using compatible endpoint
      const messages = [
        { role: 'system' as const, content: systemMessage },
        ...history.map(msg => ({ role: msg.role === 'user' ? 'user' as const : 'assistant' as const, content: msg.content })),
        { role: 'user' as const, content: message }
      ];

      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          temperature: 0.6
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || `Chyba DeepSeek: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content || '';
    }
    return '';
  } catch (error: any) {
    console.error('Chat failed', error);
    return `⚠️ Omlouvám se, při komunikaci s AI došlo k chybě: \`${error?.message || 'Neznámá chyba'}\`. Odpovídám v náhradním lokálním režimu:
    
Podle norem ČSN musí být všechny obvody řádně dimenzovány a jištěny. Pro podrobné rady prosím zkontrolujte nastavení API klíče.`;
  }
}
