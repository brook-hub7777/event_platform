import Collection from '@/components/shared/Collection'
import { Button } from '@/components/ui/button'
import { getAllEvents } from '@/lib/actions/event.actions';
import { SearchParamProps } from '@/types';
import Image from 'next/image'
import Link from 'next/link'

const heroPhotos = [
  {
    src: '/assets/images/hero-live-performance.png',
    alt: 'A guest dancing at a live event in colorful lights',
    label: 'Live music',
    background: 'bg-violet-200 rotate-[-8deg]',
    badge: 'bg-violet-200',
    position: 'lg:left-0 lg:top-[72px]',
  },
  {
    src: '/assets/images/hero-conference-hall.png',
    alt: 'A modern conference hall prepared for a presentation',
    label: 'Conference hall',
    background: 'bg-pink-200 rotate-[7deg]',
    badge: 'bg-pink-200',
    position: 'lg:left-5 lg:bottom-[64px]',
  },
  {
    src: '/assets/images/hero-event-performer.png',
    alt: 'A performer celebrating at a live event',
    label: 'Dance & culture',
    background: 'bg-amber-200 rotate-[8deg]',
    badge: 'bg-amber-200',
    position: 'lg:right-5 lg:top-[72px]',
  },
  {
    src: '/assets/images/hero-conference-speaker.png',
    alt: 'A speaker presenting to an audience at a conference',
    label: 'Talks & ideas',
    background: 'bg-sky-200 rotate-[-7deg]',
    badge: 'bg-sky-200',
    position: 'lg:right-0 lg:bottom-[64px]',
  },
]

export default async function Home({ searchParams }: SearchParamProps) {
  const page = Number(searchParams?.page) || 1;
  const searchText = (searchParams?.query as string) || '';
  const category = (searchParams?.category as string) || '';

  const events = await getAllEvents({
    query: searchText,
    category,
    page,
    limit: 6
  })

  return (
    <>
      <section className="relative overflow-hidden py-5 md:py-8 lg:py-2">
        <div className="wrapper relative mx-auto grid grid-cols-2 items-center gap-x-5 gap-y-8 lg:block lg:min-h-[540px]">
          <div className="col-span-2 mx-auto flex max-w-3xl flex-col items-center justify-center gap-4 py-2 text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:z-10 lg:w-[52%] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:py-0">
            <h1 className="mx-auto max-w-[22ch] text-[32px] font-bold leading-[1.15] md:text-[38px] lg:text-[46px] xl:text-[50px]">
              <span className="block">
                The{' '}
                <Image src="/assets/icons/hero-person.png" alt="" aria-hidden="true" width={52} height={50} className="inline-block h-[1em] w-[1em] align-[-0.08em] grayscale contrast-[6] mix-blend-multiply" />{' '}
                people platform.
              </span>
              <span className="block">
                Where{' '}
                <Image src="/assets/icons/hero-ball.png" alt="" aria-hidden="true" width={52} height={50} className="inline-block h-[1em] w-[1em] align-[-0.08em] grayscale contrast-[6] mix-blend-multiply" />{' '}
                interests
              </span>
              <span className="block">
                become{' '}
                <Image src="/assets/icons/hero-heart.png" alt="" aria-hidden="true" width={52} height={50} className="inline-block h-[1em] w-[1em] align-[-0.08em] grayscale contrast-[6] mix-blend-multiply" />{' '}
                friendships.
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-[17px] leading-[1.55] text-gray-600 md:text-[18px] lg:text-[20px]">
              Whatever your interest, from hiking and reading to networking and skill sharing, there are thousands of people who share it on Vesper. Events are happening every day—sign up to join the fun.
            </p>
            <Button size="lg" asChild className="button w-full sm:w-fit">
              <Link href="#events">
                Join Vesper
              </Link>
            </Button>
          </div>

          {heroPhotos.map((photo, index) => (
            <figure
              key={photo.src}
              className={`relative isolate mx-auto aspect-[4/3] w-full max-w-[240px] lg:absolute lg:m-0 lg:w-[220px] xl:w-[240px] ${photo.position}`}
            >
              <span
                aria-hidden="true"
                className={`absolute -inset-2 z-0 rounded-[42%_58%_55%_45%] ${photo.background}`}
              />
              <div className="absolute inset-0 z-10 overflow-hidden rounded-[24px] border-4 border-white bg-white shadow-xl">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 640px) 42vw, (max-width: 1024px) 40vw, 220px"
                  className="object-cover object-center"
                />
              </div>
              <figcaption className={`absolute -bottom-3 left-3 z-20 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-900 shadow-md ${photo.badge}`}>
                {photo.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </section> 

      <section id="events" className="wrapper my-8 flex flex-col gap-8 md:gap-12">
        <h2 className="h2-bold">Trust by <br /> Thousands of Events</h2>

        <Collection 
          data={events?.data}
          emptyTitle="No Events Found"
          emptyStateSubtext="Come back later"
          collectionType="All_Events"
          limit={6}
          page={page}
          totalPages={events?.totalPages}
        />
      </section>
    </>
  )
}
