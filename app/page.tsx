export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-8">NEET Life Simulator</h1>
        <p className="mb-8 text-lg">從18歲開始的人生模擬器</p>
        <a 
          href="/play"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg inline-block"
        >
          開始新遊戲
        </a>
      </div>
    </main>
  )
}