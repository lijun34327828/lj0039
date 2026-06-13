## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (React + Vite)"
        A["文件上传组件"]
        B["命名规则配置"]
        C["文件列表预览"]
        D["状态管理 (Zustand)"]
        E["API 调用层"]
    end
    
    subgraph "后端 (Express.js 端口 8729)"
        F["文件上传中间件 (Multer)"]
        G["命名规则引擎"]
        H["压缩打包 (Archiver)"]
        I["临时文件清理"]
        J["API 控制器"]
    end
    
    subgraph "文件系统"
        K["临时上传目录 (uploads/)"]
        L["临时输出目录 (output/)"]
    end
    
    A --> F
    B --> G
    E --> J
    J --> F
    J --> G
    J --> H
    F --> K
    G --> K
    H --> L
    I --> K
    I --> L
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite@5 + TailwindCSS@3 + Zustand@4 + lucide-react@0.294
- **后端**：Express@4 + TypeScript + Multer@1.4 + Archiver@6 + cors@2.8
- **构建工具**：Vite 初始化项目（react-express-ts 模板）
- **文件存储**：本地文件系统，临时文件定期自动清理
- **端口**：后端服务运行于 8729 端口

## 3. 路由定义

| 路由 | 方法 | 用途 |
|------|------|------|
| / | GET | 前端静态页面 |
| /api/upload | POST | 批量上传文件 |
| /api/rename | POST | 预览重命名结果 |
| /api/download | POST | 生成压缩包并下载 |
| /api/clear | DELETE | 清空当前会话文件 |
| /health | GET | 健康检查 |

## 4. API 定义

### 4.1 类型定义

```typescript
interface FileItem {
  id: string;
  originalName: string;
  size: number;
  type: string;
  previewName: string;
}

interface RenameRules {
  prefix: {
    enabled: boolean;
    value: string;
  };
  suffix: {
    enabled: boolean;
    value: string;
  };
  sequence: {
    enabled: boolean;
    start: number;
    step: number;
    digits: number;
    position: 'prefix' | 'suffix';
  };
  replace: {
    enabled: boolean;
    find: string;
    replace: string;
    useRegex: boolean;
  };
  extension: {
    enabled: boolean;
    value: string;
  };
}

interface UploadResponse {
  success: boolean;
  files: FileItem[];
  sessionId: string;
}

interface RenamePreviewRequest {
  sessionId: string;
  rules: RenameRules;
  files: string[];
}

interface RenamePreviewResponse {
  success: boolean;
  results: {
    originalName: string;
    newName: string;
    conflict: boolean;
  }[];
}

interface DownloadRequest {
  sessionId: string;
  rules: RenameRules;
  files: { id: string; newName: string }[];
}
```

## 5. 服务端架构

```mermaid
graph LR
    A["API 路由层"] --> B["Controller"]
    B --> C["Service 层"]
    C --> D["文件操作工具"]
    C --> E["命名规则引擎"]
    C --> F["压缩打包工具"]
    G["定时清理任务"] --> D
```

### 模块说明

| 模块 | 文件路径 | 职责 |
|------|----------|------|
| 服务器入口 | `api/index.ts` | Express 服务初始化，端口 8729 监听 |
| 上传控制器 | `api/controllers/uploadController.ts` | 处理文件上传，会话管理 |
| 重命名控制器 | `api/controllers/renameController.ts` | 处理重命名预览请求 |
| 下载控制器 | `api/controllers/downloadController.ts` | 生成压缩包，流式下载 |
| 规则引擎 | `api/services/renameService.ts` | 命名规则应用，冲突检测 |
| 文件服务 | `api/services/fileService.ts` | 文件读写，临时目录管理 |
| 清理任务 | `api/services/cleanupService.ts` | 定时清理过期临时文件 |

## 6. 核心配置

### 6.1 服务配置

| 配置项 | 值 | 说明 |
|--------|----|------|
| PORT | 8729 | 服务端口 |
| MAX_FILES | 100 | 单次最大上传数量 |
| MAX_FILE_SIZE | 50MB | 单文件最大体积 |
| TEMP_DIR | `uploads/` | 临时上传目录 |
| OUTPUT_DIR | `output/` | 压缩包输出目录 |
| FILE_EXPIRE_HOURS | 1 | 临时文件过期时间（小时） |
| CLEANUP_INTERVAL_MIN | 30 | 清理任务执行间隔（分钟） |

### 6.2 特殊字符处理

- 非法字符过滤：`/ \ : * ? " < > |` 等自动替换为 `_`
- 文件名首尾空格自动去除
- 连续特殊字符合并为单个下划线
- 中文、日文、韩文等 Unicode 字符保留
- 文件名长度限制：最大 255 字符

### 6.3 重名处理策略

- 检测到重名时，自动追加 `(1)`, `(2)` 等序号
- 序号追加在扩展名前
- 支持多层重名检测：`file.jpg` → `file(1).jpg` → `file(2).jpg`
