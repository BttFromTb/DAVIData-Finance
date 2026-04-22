import ShaderBackground from './components/shader-background'
import FinanceDashboard from './components/FinanceDashboard'
import './App.css'

function App() {
  return (
    <div className="dark relative w-full min-h-screen font-sans selection:bg-purple-500/30 bg-transparent">
      {/* Premium Shader Background */}
      <ShaderBackground />
      
      {/* Content Layer */}
      <main className="relative z-10">
        <FinanceDashboard />
      </main>
    </div>
  )
}

export default App
