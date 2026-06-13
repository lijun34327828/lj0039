import { FileText, Sparkles } from 'lucide-react';
import { FileUpload } from '@/components/FileUpload';
import { RenameRules } from '@/components/RenameRules';
import { FileList } from '@/components/FileList';
import { MessageToast } from '@/components/MessageToast';
import { FooterBar } from '@/components/FooterBar';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <MessageToast />

      <header className="border-b border-primary-600/50 bg-dark-900/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent-500/20">
                <FileText className="w-6 h-6 text-accent-500" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-dark-50 flex items-center gap-2">
                  FileRenamer
                  <Sparkles className="w-4 h-4 text-accent-400" />
                </h1>
                <p className="text-xs text-dark-100/50 font-mono">
                  批量文件重命名处理服务
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-dark-100/40 font-mono">
                高效 · 安全 · 自动清理
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6">
        <FileUpload />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <RenameRules />
          </div>
          <div className="lg:col-span-2 h-[600px]">
            <FileList />
          </div>
        </div>
      </main>

      <FooterBar />
    </div>
  );
}
