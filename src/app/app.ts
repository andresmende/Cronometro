import { Component, signal, computed, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnDestroy {
  protected readonly title = signal('Cronómetro');
  
  // Estado de la interfaz usando Signals
  tiempo = signal(0);
  enMarcha = signal(false);

  // Observable frío: no hace nada hasta que se llama a .subscribe()
  private cronometro$ = interval(1000);
  private suscripcion: Subscription | null = null;

  // Signal computado: se actualiza automáticamente cuando 'tiempo' cambia
  tiempoFormateado = computed(() => {
    const t = this.tiempo();
    const minutos = Math.floor(t / 60).toString().padStart(2, '0');
    const segundos = (t % 60).toString().padStart(2, '0');
    return `${minutos}:${segundos}`;
  });

  iniciar(): void {
    if (!this.enMarcha()) {
      this.enMarcha.set(true);
      // Al suscribirnos, el observable frío arranca la emisión de valores
      this.suscripcion = this.cronometro$.subscribe(() => {
        this.tiempo.update(valorActual => valorActual + 1);
      });
    }
  }

  pausar(): void {
    if (this.enMarcha() && this.suscripcion) {
      this.enMarcha.set(false);
      // Al desuscribirnos, detenemos el observable
      this.suscripcion.unsubscribe();
    }
  }

  reiniciar(): void {
    this.pausar();
    this.tiempo.set(0);
  }

  // Limpieza al destruir el componente para evitar fugas de memoria
  ngOnDestroy(): void {
    this.pausar();
  }
}
