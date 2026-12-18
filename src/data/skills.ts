/**
 * skills.ts
 *
 * The five groups of tools shown as planets in the Skills section. `orbit`, `angle` and `size` place
 * the planet in the 1180×640 drawing; `slug` is the simple-icons logo ('' when there is none, the
 * moon then shows the tool's initials); `where` is a short note on where the tool was used.
 */
export interface Tool { name: string; slug: string; where: string }
export interface Group { name: string; size: number; orbit: number; angle: number; tools: Tool[] }

const t = (name: string, slug: string, where: string): Tool => ({ name, slug, where });

export const skills: Group[] = [
  { name: 'Languages', size: 104, orbit: 250, angle: -30, tools: [
    t('Python', 'python', 'Jarvis · sift · ASL-live'), t('TypeScript', 'typescript', 'fOS'), t('JavaScript', 'javascript', 'blueprint · mods'),
    t('C++', 'cplusplus', 'Coursework'), t('Java', 'openjdk', 'Coursework'), t('C#', 'dotnet', 'Coursework'), t('SQL', '', 'PORINI')] },
  { name: 'Web', size: 112, orbit: 420, angle: 24, tools: [
    t('React', 'react', 'Jarvis · this site'), t('Node.js', 'nodedotjs', 'blueprint'), t('Express', 'express', 'PORINI'),
    t('FastAPI', 'fastapi', 'Jarvis'), t('Flask', 'flask', 'Early projects'), t('Tailwind', 'tailwindcss', 'This site'),
    t('Tauri', 'tauri', 'fOS · chosen over Electron'), t('Svelte', 'svelte', 'fOS'), t('Next.js', 'nextdotjs', 'sift'), t('Astro', 'astro', 'cod3x site')] },
  { name: 'Cloud & data', size: 150, orbit: 610, angle: -15, tools: [
    t('Azure', '', 'Jarvis · az-mod'), t('Cosmos DB', '', 'Jarvis'), t('SQLite', 'sqlite', 'sift · fOS'),
    t('MongoDB', 'mongodb', 'Scraping app'), t('Docker', 'docker', 'Local deploys'), t('GitHub Actions', 'githubactions', 'CI/CD'),
    t('DVC', 'dvc', 'mote'), t('Container Apps', '', 'fOS · Bicep'), t('Data analysis', '', 'Helpdesk voice benchmark')] },
  { name: 'AI', size: 124, orbit: 800, angle: 12, tools: [
    t('Claude Code', 'claude', 'blueprint · mods'), t('Azure OpenAI', '', 'Jarvis'), t('OpenAI API', '', 'AI Calendar'),
    t('Ollama', 'ollama', 'Escape Room'), t('MediaPipe', 'mediapipe', 'ASL-live'), t('Agents', '', 'Jarvis · blueprint'),
    t('MCP', 'modelcontextprotocol', 'fOS'), t('LiveKit', 'livekit', 'Voice agents'), t('PyTorch', 'pytorch', 'ASL-live'), t('TensorFlow Lite', 'tensorflow', 'mote')] },
  { name: 'Tools', size: 96, orbit: 985, angle: -9, tools: [
    t('Git', 'git', 'Every project'), t('GitHub', 'github', 'Every project'), t('VS Code', '', 'Daily'),
    t('Cursor', 'cursor', 'Daily'), t('Raspberry Pi', 'raspberrypi', 'ASL-live'), t('Godot', 'godotengine', 'Escape Room'),
    t('ESP32', 'espressif', 'NEOLED · mote'), t('Testing', 'pytest', 'Pytest · Vitest · Playwright'), t('uv', 'uv', 'fcc-dashboard · Jarvis')] },
];
