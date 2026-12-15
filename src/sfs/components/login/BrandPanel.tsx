import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const ease = [0.16, 1, 0.3, 1] as const

/** The photographs the sign-in screens use, each cropped so the people stay in frame. */
const scenes = {
  /** Student login. */
  student: { src: '/images/pages/auth-login.jpg', width: 1600, height: 1067, position: '62% 40%' },
  signup: { src: '/images/pages/auth-signup.jpg', width: 1600, height: 900, position: '50% 45%' },
  forgot: { src: '/images/pages/auth-forgot-password.jpg', width: 1600, height: 1067, position: '50% 50%' },
  partner: { src: '/images/partner.jpg', width: 1200, height: 800, position: '72% 35%' },
  partnerSignup: { src: '/images/pages/partner-signup.jpg', width: 1600, height: 900, position: '50% 50%' },
  admin: { src: '/images/network.jpg', width: 1600, height: 1068, position: '68% 30%' },
} as const

export type BrandScene = keyof typeof scenes

interface BrandPanelProps {
  title?: string
  text?: string
  scene?: BrandScene
}

/**
 * Left panel: a real photograph from the site behind the welcome line. A deep-blue scrim rises from the bottom edge so the
 * words stay readable whatever the crop. On phones it becomes a short banner above the form.
 */
export function BrandPanel({ title = 'Start Your Journey', text = 'Explore, innovate, and connect with the Ascendera community', scene = 'student' }: BrandPanelProps) {
  const photo = scenes[scene]
  return (
    <section
      aria-label="Welcome to Ascendera"
      className="relative isolate flex min-h-[14.5rem] flex-col overflow-hidden text-white sm:min-h-[17rem] lg:min-h-0"
    >
      <motion.img
        src={photo.src}
        alt=""
        // The biggest thing on the first screen: ask the browser to fetch it first. (React 18 has no typed prop for this.)
        {...({ fetchpriority: 'high' } as object)}
        decoding="async"
        width={photo.width}
        height={photo.height}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease }}
        style={{ objectPosition: photo.position }}
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div aria-hidden="true" className="login-scrim absolute inset-0 -z-10" />

      <div className="flex flex-1 flex-col p-6 sm:p-8 lg:p-10">
        <Link to="/" aria-label="Ascendera home" className="on-dark flex w-fit items-center gap-3 rounded-control">
          <img
            src="/images/brand/ascendera-emblem.png"
            alt=""
            width={187}
            height={260}
            className="h-12 w-auto object-contain brightness-0 invert sm:h-16"
          />
          <img
            src="/images/brand/ascendera-wordmark.png"
            alt="Ascendera"
            width={440}
            height={51}
            className="h-auto w-32 brightness-0 invert sm:w-40"
          />
        </Link>

        <div className="mt-auto grid gap-3 pt-8">
          <p className="t-display text-white">{title}</p>
          <span aria-hidden="true" className="block h-1 w-16 rounded-full bg-gold" />
          <p className="t-lead hidden max-w-sm text-white/90 sm:block">{text}</p>
        </div>
      </div>
    </section>
  )
}
