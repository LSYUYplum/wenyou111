// apps/web/src/types/index.ts
export interface NodeContent {
  speaker: string;
  avatar: string | null;
  text: string;
  isRichText: boolean;
  effects: { shake: boolean; filter: string | null; };
}

export interface Choice {
  text: string;
  nextNodeId: string;
  condition?: string;
}

export interface Node {
  nodeId: string;
  type: 'dialogue' | 'choice' | 'condition' | 'ending';
  content: NodeContent;
  nextNodeId: string | null;
  choices: Choice[];
  overrides: { dialogOpacity: number | null; };
  backgroundUrl?: string;
  variableChange?: string;
  bgmUrl?: string;
}

export interface Chapter {
  chapterId: string;
  chapterName: string;
  nodes: Node[];
}

export interface ProjectSettings {
  defaultDialogOpacity: number;
  theme: string;
}

export interface VNVariable {
  id: string;
  name: string;
  type: 'number' | 'boolean' | 'string';
  initialValue: any;
}

export interface VNAssets {
  characters: any[]; 
  backgrounds: { id: string; url: string }[];
  bgms: { name: string; url: string }[];
}

export interface VNProject {
  projectId: string;
  projectName: string;
  version: string;
  settings: ProjectSettings;
  variables: VNVariable[];
  assets: VNAssets;
  chapters: Chapter[];
  endings?: { id: string; name: string; condition: string }[]; // 新增：结局管理
}

export const createDefaultProject = (): VNProject => ({
  projectId: `proj_${Date.now()}`,
  projectName: "未命名文游项目",
  version: "1.0.0",
  settings: { defaultDialogOpacity: 0.7, theme: "minimal" },
  variables: [],
  assets: { characters: [], backgrounds: [], bgms: [] },
  chapters: [
    {
      chapterId: "chap_1",
      chapterName: "第一章",
      nodes: [
        {
          nodeId: "node_start",
          type: "dialogue",
          content: { speaker: "旁白", avatar: null, text: "门被锁住了，我不知道密码。", isRichText: false, effects: { shake: false, filter: null } },
          nextNodeId: null,
          choices: [],
          overrides: { dialogOpacity: null },
          backgroundUrl: ""
        }
      ]
    }
  ],
  endings: []
});