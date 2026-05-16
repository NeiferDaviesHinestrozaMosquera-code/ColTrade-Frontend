import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function useGlobalHotkeys() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar si el usuario está escribiendo en un input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      // Ctrl + K -> Overview (Inicio)
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toast.info('Navegando a Inicio...');
        router.push('/overview');
      }

      // Alt + S -> Simulador
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toast.info('Navegando a Simulador...');
        router.push('/simulador');
      }

      // Alt + O -> Operaciones
      if (e.altKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        toast.info('Navegando a Operaciones...');
        router.push('/operations');
      }

      // Alt + C -> Calculadora
      if (e.altKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        toast.info('Navegando a Calculadora...');
        router.push('/calculator');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);
}
