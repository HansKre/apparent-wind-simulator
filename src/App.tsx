import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { WindSimulator } from "./components/WindSimulator";

export function App() {
  return (
    <div
      className="min-h-screen w-full flex flex-col"
      data-testid="app-container"
    >
      <Header />

      <main
        className="flex-1 flex items-center justify-center"
        data-testid="app-main"
      >
        <div className="w-full h-full" data-testid="main-content">
          <WindSimulator />
        </div>
      </main>

      <Footer />
    </div>
  );
}
