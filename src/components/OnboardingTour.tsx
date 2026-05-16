'use client';
import { useEffect } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export function OnboardingTour() {
  useEffect(() => {
    // Verificar si ya se mostró el tour
    const hasSeenTour = localStorage.getItem('coltrade_tour_completed');
    if (hasSeenTour) return;

    // Pequeño timeout para asegurar que el DOM cargó
    const timer = setTimeout(() => {
      const driverObj = driver({
        showProgress: true,
        animate: true,
        allowClose: false,
        doneBtnText: 'Finalizar',
        nextBtnText: 'Siguiente',
        prevBtnText: 'Anterior',
        steps: [
          {
            element: 'body',
            popover: {
              title: '¡Bienvenido a ColTrade! 👋',
              description: 'Te daremos un rápido recorrido por las principales herramientas de tu nueva plataforma de comercio exterior.',
              side: 'over',
              align: 'center'
            }
          },
          {
            element: 'a[href="/overview"]',
            popover: {
              title: 'Dashboard (Inicio)',
              description: 'Aquí verás un resumen de todas tus operaciones, indicadores clave y alertas recientes.',
              side: 'right',
              align: 'start'
            }
          },
          {
            element: 'a[href="/operations"]',
            popover: {
              title: 'Tus Operaciones',
              description: 'Gestiona importaciones y exportaciones. Haz seguimiento a los estados y documentos asociados.',
              side: 'right',
              align: 'start'
            }
          },
          {
            element: 'a[href="/calculator"]',
            popover: {
              title: 'Calculadora Aduanera',
              description: 'Estima rápidamente los impuestos (arancel, IVA) y el costo total de una importación simple.',
              side: 'right',
              align: 'start'
            }
          },
          {
            element: 'a[href="/simulador"]',
            popover: {
              title: 'Simulador ComEx',
              description: '¡NUEVO! Proyecta escenarios completos de importación/exportación y compara costos lado a lado.',
              side: 'right',
              align: 'start'
            }
          },
          {
            element: 'a[href="/nandina"]',
            popover: {
              title: 'Clasificador Arancelario',
              description: 'Usa nuestra Inteligencia Artificial para encontrar la subpartida NANDINA correcta para tus productos.',
              side: 'right',
              align: 'start'
            }
          },
          {
            popover: {
              title: '¡Todo listo!',
              description: 'Recuerda que puedes usar atajos de teclado como Alt+S para ir al simulador o Ctrl+K para volver al inicio.',
              side: 'over',
              align: 'center'
            }
          }
        ],
        onDestroyStarted: () => {
          localStorage.setItem('coltrade_tour_completed', 'true');
          driverObj.destroy();
        }
      });

      driverObj.drive();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return null; // Componente sin UI (solo lógica)
}
