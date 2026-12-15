import { ArrowRight, ArrowUpRight, Buildings, GraduationCap, Student, UsersThree, type Icon } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { links } from '../config'
import { stats } from '../data/content'
import { Button } from './ui/Button'

const ease = [0.16, 1, 0.3, 1] as const
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
})

/**
 * The hero's backdrop: a misty blue mountain range across the full width, with the climber on a rock in front of a snowy
 * peak on the right and the faint Ascendera "A" and gold swoosh behind him. Made from the design mockup with its painted
 * text removed. The sky at the top matches the section colour and the bottom fades out, so it blends into the page.
 */
const ART = {
  src: '/images/home-ascend-mountains.webp',
  width: 1672,
  height: 684,
  alt: 'A hiker with a backpack standing on a rocky summit above a range of misty blue mountains',
}

/** One icon per headline figure; the figures and their labels come from the data. */
const STAT_ICONS: Record<string, Icon> = {
  'Skill Programs': GraduationCap,
  'Industry Mentors': UsersThree,
  Learners: Student,
  'Academic & Industry Partners': Buildings,
}

/**
 * Home hero: "Build skills. Unlock Potential, Ascend." over the mountain backdrop, and the platform's headline figures on a
 * white card that sits over the foot of the mountains.
 *
 * From 1024px the backdrop spans the whole width behind the text, its foot pinned just under the top of the card. Where
 * the text area is taller than the picture, the section's own sky colour fills the space above it seamlessly. Below
 * 1024px the text comes first on the plain sky and the picture follows (cropped around the climber, its top faded in),
 * with the card overlapping its foot.
 */
export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-gradient-to-b from-[#f5f8fe] to-[#f4f6fd]">
      <div className="relative">
        <div className="container-x relative z-10 pt-28 sm:pt-32 lg:min-h-[36rem] lg:pt-40 lg:pb-24 xl:min-h-[40rem]">
          <div className="relative z-10 max-w-[38rem] lg:max-w-[34rem] xl:max-w-[40rem]">
            <motion.h1
              id="hero-title"
              {...rise(0.05)}
              className="!m-0 !text-[2.6rem] !leading-[1.05] !font-bold tracking-[-0.02em] !text-deep min-[400px]:!text-[3rem] sm:!text-[3.75rem] lg:!text-[3.5rem] xl:!text-[4.5rem]"
            >
              <span className="block">Build skills.</span>
              <span className="block">Unlock Potential,</span>
              <span className="block bg-gradient-to-b from-gold to-gold-deep bg-clip-text text-transparent">Ascend.</span>
            </motion.h1>

            <motion.div {...rise(0.18)}>
              <span aria-hidden="true" className="mt-5 block h-1 w-20 rounded-full bg-gold" />
              <p className="!m-0 !mt-4 text-xl font-light italic text-deep/85 sm:text-2xl">A New Era of Growth</p>
            </motion.div>

            <motion.div {...rise(0.3)} className="mt-8 flex flex-wrap gap-3">
              <Button href="#academy">
                Explore Our Academy
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button href={links.signup} variant="gold">
                Get Started
                <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
              </Button>
            </motion.div>
          </div>
        </div>

        <motion.img
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease }}
          src={ART.src}
          alt={ART.alt}
          width={ART.width}
          height={ART.height}
          {...({ fetchpriority: 'high' } as object)}
          decoding="async"
          className="mt-2 block h-[17rem] w-full max-w-none object-cover object-[68%_100%] [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_25%)] [mask-image:linear-gradient(to_bottom,transparent,#000_25%)] sm:h-[24rem] lg:absolute lg:inset-x-0 lg:-bottom-8 lg:mt-0 lg:h-auto lg:[-webkit-mask-image:none] lg:[mask-image:none]"
        />
      </div>

      <div className="container-x relative z-10 -mt-10 pb-14 sm:-mt-14 sm:pb-16 lg:-mt-12">
        <motion.dl
          {...rise(0.4)}
          aria-label="Ascendera in numbers"
          className="!m-0 grid grid-cols-2 gap-y-6 rounded-panel bg-white py-5 shadow-raised ring-1 ring-ink/5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-ink/10 sm:py-7"
        >
          {stats.map((s, i) => {
            const StatIcon = STAT_ICONS[s.label] ?? Student
            return (
              // Phones: two rows of two, with a rule between the columns. From 640px: one row of four.
              <div key={s.label} className={`flex flex-col items-center px-2 text-center sm:px-4 ${i % 2 === 1 ? 'border-l border-ink/10 sm:border-l-0' : ''}`}>
                <StatIcon aria-hidden="true" weight="duotone" className="size-7 text-gold sm:size-10" />
                {/* <dt> comes first in the markup, as a description list requires; order-last shows it under the figure. */}
                <dt className="t-small order-last mt-1.5 text-ink/75 sm:mt-2">{s.label}</dt>
                <dd className="!m-0 mt-2 text-2xl leading-none font-bold tracking-tight text-deep tabular-nums sm:mt-3 sm:text-3xl lg:text-4xl">{s.value}</dd>
              </div>
            )
          })}
        </motion.dl>
      </div>
    </section>
  )
}
