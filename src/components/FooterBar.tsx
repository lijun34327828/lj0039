import { Server, Clock, HardDrive } from 'lucide-react';
import { APP_CONFIG } from '@shared/constants.js';

export function FooterBar() {
  return (
    <div className="border-t border-primary-600/50 bg-dark-900/80 backdrop-blur-sm px-6 py-3">
      <div className="flex items-center justify-between text-xs font-mono text-dark-100/50">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-accent-400" />
            服务端口: {APP_CONFIG.PORT}
          </span>
          <span className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-accent-400" />
            单次最大: {APP_CONFIG.MAX_FILES} 个文件
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-accent-400" />
            临时文件保留: {APP_CONFIG.FILE_EXPIRE_HOURS} 小时
          </span>
        </div>
        <div>
          <span>
            特殊字符自动处理 · 重名自动追加序号 · 每 {APP_CONFIG.CLEANUP_INTERVAL_MIN} 分钟自动清理
          </span>
        </div>
      </div>
    </div>
  );
}
