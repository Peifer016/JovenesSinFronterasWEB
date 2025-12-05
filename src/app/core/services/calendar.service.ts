import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface DateProperties {
  day: string;
  month: number;
  monthname: string;
  year: number;
  weekday: number;
  weekdayname: string;
}

@Injectable({
  providedIn: 'root'
})
export class CalendarService {
  private currentDate = new Date();
  private month = this.currentDate.getMonth();
  private year = this.currentDate.getFullYear();
  
  private calendarData: { [key: string]: string } = {};

  // Inicializar options ANTES de usarlo en calendarUpdate
  private options = {
    weeks: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    weekabbrs: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    months: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    monthabbrs: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    displayWeekAbbr: true,
    displayMonthAbbr: false,
    startIn: 1
  };

  // Inicializar BehaviorSubject DESPUÉS de options
  private calendarUpdate = new BehaviorSubject<{month: string, year: number}>({
    month: this.getMonthName(),
    year: this.year
  });

  calendarUpdate$ = this.calendarUpdate.asObservable();

  constructor() {
    console.log('CalendarService initialized');
  }

  getCalendarData(): { days: any[], weekDays: string[] } {
    const year = this.year;
    const month = this.month;
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const monthLength = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    let day = 1;

    // Generar 6 semanas (42 días) para cubrir todos los casos
    for (let i = 0; i < 42; i++) {
      const weekIndex = Math.floor(i / 7);
      const dayIndex = i % 7;
      
      // Calcular si este día pertenece al mes actual, anterior o siguiente
      let currentDate: Date;
      let isCurrentMonth = false;
      let dayNumber: number;
      
      if (i < startingDay) {
        // Días del mes anterior
        const prevMonth = new Date(year, month, 0);
        const prevMonthLength = prevMonth.getDate();
        dayNumber = prevMonthLength - (startingDay - i - 1);
        currentDate = new Date(year, month - 1, dayNumber);
      } else if (day <= monthLength) {
        // Días del mes actual
        dayNumber = day;
        currentDate = new Date(year, month, day);
        isCurrentMonth = true;
        day++;
      } else {
        // Días del próximo mes
        dayNumber = day - monthLength;
        currentDate = new Date(year, month + 1, dayNumber);
        day++;
      }
      
      const dateStr = this.formatDate(currentDate);
      const dayData = {
        date: currentDate,
        content: this.calendarData[dateStr] || '',
        isToday: this.isToday(currentDate),
        isCurrentMonth: isCurrentMonth,
        dayNumber: dayNumber
      };
      
      days.push(dayData);
    }

    return {
      days: this.chunkArray(days, 7),
      weekDays: this.options.displayWeekAbbr ? this.options.weekabbrs : this.options.weeks
    };
  }

  gotoPreviousMonth(): void {
    if (this.month > 0) {
      this.month--;
    } else {
      this.month = 11;
      this.year--;
    }
    this.updateCalendar();
  }

  gotoNextMonth(): void {
    if (this.month < 11) {
      this.month++;
    } else {
      this.month = 0;
      this.year++;
    }
    this.updateCalendar();
  }

  gotoToday(): void {
    this.currentDate = new Date();
    this.month = this.currentDate.getMonth();
    this.year = this.currentDate.getFullYear();
    this.updateCalendar();
  }

  gotoMonthYear(month: number, year: number): void {
    this.month = month;
    this.year = year;
    this.updateCalendar();
  }

  getMonthName(): string {
    // Verificar que options existe antes de acceder a sus propiedades
    if (!this.options) {
      console.error('Options is not defined');
      return 'Enero';
    }
    
    return this.options.displayMonthAbbr ? 
           this.options.monthabbrs[this.month] : 
           this.options.months[this.month];
  }

  getYear(): number {
    return this.year;
  }

  getDateProperties(date: Date): DateProperties {
    if (!this.options) {
      return {
        day: date.getDate().toString(),
        month: date.getMonth() + 1,
        monthname: 'Enero',
        year: date.getFullYear(),
        weekday: date.getDay(),
        weekdayname: 'Domingo'
      };
    }

    return {
      day: date.getDate().toString(),
      month: date.getMonth() + 1,
      monthname: this.options.months[date.getMonth()],
      year: date.getFullYear(),
      weekday: date.getDay(),
      weekdayname: this.options.weeks[date.getDay()]
    };
  }

  setEvent(date: string, content: string): void {
    this.calendarData[date] = content;
    this.updateCalendar();
  }

  private updateCalendar(): void {
    this.calendarUpdate.next({
      month: this.getMonthName(),
      year: this.year
    });
  }

  private formatDate(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}-${day}-${date.getFullYear()}`;
  }

  private isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  private chunkArray(array: any[], size: number): any[] {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}