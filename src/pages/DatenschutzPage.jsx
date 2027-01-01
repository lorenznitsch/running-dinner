import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import LanguageSwitch from '../components/LanguageSwitch'
import Logo from '../components/Logo'
import PrivacyDe from '../content/PrivacyDe'
import PrivacyEn from '../content/PrivacyEn'
import { useLang } from '../lib/i18n'


export default function DatenschutzPage() {
  const { tr } = useLang()
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{tr('← Startseite', '← Home')}</Link>
            <LanguageSwitch />
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-[1.75rem] sm:text-4xl font-display text-gray-900 mb-2">{tr('Datenschutzerklärung', 'Privacy policy')}</h1>
        <p className="text-gray-400 text-sm mb-12">{tr('Stand: Januar 2027', 'Last updated: January 2027')}</p>

        <div className="prose prose-gray max-w-none space-y-10 text-gray-700 leading-relaxed">

          {tr(<PrivacyDe />, <PrivacyEn />)}

        </div>
      </main>

      <Footer className="mt-16" />
    </div>
  )
}
