import { loginUrl } from '@/api/client'
import Aurora from '@/components/Aurora'
import GradientText from '@/components/GradientText'
import Magnet from '@/components/Magnet'
import SpotlightCard from '@/components/SpotlightCard'
import SplitText from '@/components/SplitText'
import { Button } from '@/components/ui/button'

const cards = [
  {
    title: '¿Qué es?',
    text: 'Un clon de Spotify Wrapped que puedes ver cuando quieras, sin esperar a diciembre.',
  },
  {
    title: '¿Cómo funciona?',
    text: 'Inicias sesión con Spotify, leemos tu top y te lo mostramos en segundos.',
  },
  {
    title: 'Tus datos',
    text: 'Solo lectura. No guardamos nada: tu token vive en tu navegador mientras la pestaña esté abierta.',
  },
  {
    title: 'Hecho con',
    text: 'FastAPI en el backend y React, Tailwind y shadcn/ui en el frontend.',
  },
]

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[90vh]" aria-hidden>
        <Aurora colorStops={['#1ed760', '#0b5d2a', '#1ed760']} amplitude={1.1} blend={0.6} />
      </div>

      <main className="relative mx-auto max-w-5xl px-4 sm:px-8">
        <section className="flex min-h-screen flex-col items-center justify-center gap-6 text-center">
          <SplitText
            tag="h1"
            text="Tu Wrapped, cuando quieras"
            className="text-4xl font-bold sm:text-6xl"
            splitType="words"
            trigger="load"
          />
          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
            Descubre tus artistas y canciones más escuchados en{' '}
            <GradientText colors={['#1ed760', '#b3ffcf', '#1ed760']} className="font-bold">
              Spotify
            </GradientText>
            .
          </p>
          <Magnet padding={60} magnetStrength={3}>
            <Button size="lg" render={<a href={loginUrl} />} nativeButton={false}>
              Iniciar sesión con Spotify
            </Button>
          </Magnet>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2">
          {cards.map((c) => (
            <SpotlightCard
              key={c.title}
              spotlightColor="rgba(30, 215, 96, 0.25)"
              className="bg-card p-6"
            >
              <h2 className="text-lg font-bold">{c.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
            </SpotlightCard>
          ))}
        </section>

        <footer className="pb-8 text-center text-xs text-muted-foreground">
          Hecho por{' '}
          <a
            className="underline hover:text-foreground"
            href="https://github.com/joseenriquez1404"
          >
            José Enríquez
          </a>
        </footer>
      </main>
    </div>
  )
}
