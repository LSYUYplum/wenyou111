// apps/web/src/types/index.ts

// 基础节点内容
export interface NodeContent {
  speaker: string;
  avatar: string | null;
  text: string;
  isRichText: boolean;
  effects: {
    shake: boolean;
    filter: string | null;
  };
}

// 选项分支
export interface Choice {
  text: string;
  nextNodeId: string;
  condition?: string; // 例如 "var_1 > 50"
}

// 单个剧情节点
export interface Node {
  nodeId: string;
  type: 'dialogue' | 'choice' | 'condition' | 'ending';
  content: NodeContent;
  nextNodeId: string | null;
  choices: Choice[];
  overrides: {
    dialogOpacity: number | null;
  };
  backgroundUrl?: string;
  variableChange?: string; // <--- 新增：变量调整（如 "理智:-5"）
  bgmUrl?: string;         // <--- 新增：音乐链接
}

// 章节
export interface Chapter {
  chapterId: string;
  chapterName: string;
  nodes: Node[];
}

// 项目全局设置
export interface ProjectSettings {
  defaultDialogOpacity: number;
  theme: string;
}

// 全局变量定义
export interface VNVariable {
  id: string;
  name: string;
  type: 'number' | 'boolean' | 'string';
  initialValue: any;
}

// 素材库结构定义
export interface VNAssets {
  characters: any[]; 
  backgrounds: { id: string; url: string }[];
  bgms: any[];
}

// 整个项目的数据模型
export interface VNProject {
  projectId: string;
  projectName: string;
  version: string;
  settings: ProjectSettings;
  variables: VNVariable[];
  assets: VNAssets;
  chapters: Chapter[];
}

// 默认项目模板生成函数
export const createDefaultProject = (): VNProject => ({
  projectId: `proj_${Date.now()}`,
  projectName: "未命名文游项目",
  version: "1.0.0",
  settings: {
    defaultDialogOpacity: 0.7,
    theme: "minimal",
  },
  variables: [],
  assets: {
    characters: [],
    backgrounds: [],
    bgms: [],
  },
  chapters: [
    {
      chapterId: "chap_1",
      chapterName: "第一章",
      nodes: [
        {
          nodeId: "node_start",
          type: "dialogue",
          content: {
            speaker: "旁白",
            avatar: null,
            text: "门被锁住了，我不知道密码。",
            isRichText: false,
            effects: { shake: false, filter: null }
          },
          nextNodeId: null,
          choices: [],
          overrides: { dialogOpacity: null },
          backgroundUrl: ""
        }
      ]
    }
  ]
});