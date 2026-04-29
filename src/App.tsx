import { LeafletMap } from './components/LeafletMap'

function App() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-bold text-white mb-6">YH Map - Leaflet Edition</h1>
      <LeafletMap className="rounded-lg shadow-2xl" />
    </div>
  )
}

export default App
