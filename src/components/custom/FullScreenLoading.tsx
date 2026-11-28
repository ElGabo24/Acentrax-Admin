import { LogoCarga } from './LogoCarga'

export const FullScreenLoading = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <LogoCarga size={160} />
    </div>
)
