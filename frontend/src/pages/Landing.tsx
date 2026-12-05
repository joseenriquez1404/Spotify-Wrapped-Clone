import { Button } from '@/components/ui/button'
import { loginUrl } from '@/api/client'

const features = [
  {
    title: 'Tus artistas',
    text: 'Los artistas que más escuchas, ordenados por periodo.',
  },
  {
    title: 'Tus canciones',
    text: 'Tu top de canciones de las últimas semanas, meses o de siempre.',
  },
  {
    title: 'Sin guardar nada',
    text: 'Solo lee tu top de Spotify. No almacenamos tus datos.',
  },
]

export default function Landing() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-16 sm:px-8">
      <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-4xl font-bold sm:text-6xl">
          Tu <span className="text-primary">Spotify</span> Wrapped, cuando quieras
        </h1>
        <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
          Inicia sesión con tu cuenta de Spotify y descubre tus artistas y canciones más
          escuchados, sin esperar a diciembre.
        </p>
        <Button size="lg" render={<a href={loginUrl} />} nativeButton={false}>
          Iniciar sesión con Spotify
        </Button>
      </section>

      <section className="grid gap-4 pb-8 sm:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-lg bg-card p-5 transition-colors hover:bg-accent"
          >
            <h2 className="text-lg font-semibold">{f.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="text-center text-xs text-muted-foreground">
        Hecho por{' '}
        <a
          className="underline hover:text-foreground"
          href="https://github.com/joseenriquez1404"
        >
          José Enríquez
        </a>
      </footer>
    </main>
  )
}
