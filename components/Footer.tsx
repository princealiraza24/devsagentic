import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-200 bg-white py-8 mt-12">
      <div className="container mx-auto px-4 max-w-6xl flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
        <p>&copy;{' '}{year}{' '}DevAgentic. All rights reserved.</p>
        <div className="flex w-full flex-wrap justify-center gap-x-4 gap-y-2 md:w-auto md:justify-start">
          <Link href="/terms" className="hover:text-slate-900 transition-colors">Terms</Link>
          <Link href="/cookies" className="hover:text-slate-900 transition-colors">Cookies</Link>
          <Link href="/editorial-policy" className="hover:text-slate-900 transition-colors">Editorial Policy</Link>
          <Link href="/advertising-disclosure" className="hover:text-slate-900 transition-colors">Advertising</Link>
          <Link href="/privacy" className="hover:text-slate-900 transition-colors">Privacy Policy</Link>
          <Link href="/contact" className="hover:text-slate-900 transition-colors">Contact</Link>
          <Link href="/author/ali-raza" className="hover:text-slate-900 transition-colors">Author</Link>
          <Link href="/mcp-servers" className="hover:text-slate-900 transition-colors">MCP Servers</Link>
          <Link href="/skills" className="hover:text-slate-900 transition-colors">Agent Skills</Link>
          <Link href="/agents" className="hover:text-slate-900 transition-colors">AI Agents</Link>
          <Link href="/frameworks" className="hover:text-slate-900 transition-colors">Frameworks</Link>
        </div>
      </div>
    </footer>
  );
}
