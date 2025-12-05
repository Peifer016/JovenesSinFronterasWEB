import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { CalendarService, DateProperties } from './calendar.service';
import { Subscription } from 'rxjs';
import { CalendarService, DateProperties } from '../../../core/services/calendar.service';

export interface CalendarEvent {
  date: string; // formato: "MM-DD-YYYY"
  content: string;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss']
})
export class CalendarComponent implements OnInit, OnDestroy {
  @Input() events: CalendarEvent[] = [];
  @Input() showHeader: boolean = true;
  @Input() customClass: string = '';
  @Output() dayClick = new EventEmitter<{date: Date, events: string}>();
  @Output() monthChange = new EventEmitter<{month: string, year: number}>();

  calendarData: any;
  currentMonth: string = '';
  currentYear: number = 0;
  showEvents = false;
  selectedEvents: string = '';
  selectedDateProperties!: DateProperties;
  
  private subscription: Subscription = new Subscription();

  constructor(private calendarService: CalendarService) {}

  ngOnInit() {
    // Cargar eventos personalizados si se proporcionan
    if (this.events && this.events.length > 0) {
      this.events.forEach(event => {
        this.calendarService.setEvent(event.date, event.content);
      });
    }

    this.loadCalendar();
    
    this.subscription.add(
      this.calendarService.calendarUpdate$.subscribe(update => {
        this.currentMonth = update.month;
        this.currentYear = update.year;
        this.loadCalendar();
        this.monthChange.emit(update);
      })
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  loadCalendar(): void {
    this.calendarData = this.calendarService.getCalendarData();
    this.currentMonth = this.calendarService.getMonthName();
    this.currentYear = this.calendarService.getYear();
  }

  prevMonth(): void {
    this.calendarService.gotoPreviousMonth();
  }

  nextMonth(): void {
    this.calendarService.gotoNextMonth();
  }

  gotoToday(): void {
    this.calendarService.gotoToday();
  }

  onDayClick(day: any): void {
    if (day && day.date) {
      const eventData = {
        date: day.date,
        events: day.content || ''
      };
      
      // Emitir evento al componente padre
      this.dayClick.emit(eventData);

      // Mostrar modal solo si hay eventos
      if (day.content) {
        this.selectedDateProperties = this.calendarService.getDateProperties(day.date);
        this.selectedEvents = day.content;
        this.showEvents = true;
      }
    }
  }

  hideEvents(): void {
    this.showEvents = false;
  }

  getDayClass(day: any): string {
    if (!day) return 'fc-day';
    
    let classes = 'fc-day';
    
    if (!day.isCurrentMonth) {
      classes += ' fc-out';
    }
    if (day.isToday) {
      classes += ' fc-today';
    }
    if (day.content) {
      classes += ' fc-content';
    }
    
    return classes;
  }
}