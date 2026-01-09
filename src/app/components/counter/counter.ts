import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Player } from '../../interfaces/player.interface';

@Component({
  selector: 'app-counter',
  imports: [ReactiveFormsModule],
  templateUrl: './counter.html',
})

export default class Counter {
  counter = signal<number>(0);
  timer = signal<number>(0);
  clicksPerMinute = signal<number>(0);
  isGameActive = signal<boolean>(false);
  isNewRecord = signal<boolean>(false);
  btnIsDisabled = signal<boolean>(false);
  sortedRecords = signal<Player[]>([]);
  intervalId = signal<number | undefined>(undefined);
  name = signal<string>('');
  showLeaderboard = signal<boolean>(false);

  nameForm = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)]
  });

  constructor() {
    this.loadFromLocalStorage();
    this.nameForm.valueChanges.subscribe(value => {
      this.name.set(value);
    });
  }

  increment() {
    if (!this.isGameActive()) {
      this.isGameActive.set(true);
      this.startTimer();
    }
    this.counter.update(counter => counter + 1);
  }

  startTimer() {
    this.intervalId.set(setInterval(() => {
      this.timer.update(timer => timer + 1);
      if (this.timer() >= 10) this.endTimer();
    }, 1000));
  }

  endTimer() {
    this.clicksPerMinute.set(this.counter() * 6);
    this.isGameActive.set(false);
    clearInterval(this.intervalId());
    this.intervalId.set(undefined);
    this.btnIsDisabled.set(true);
    this.checkIfIsNewRecord();
  }

  reset() {
    this.counter.set(0);
    this.timer.set(0);
    this.clicksPerMinute.set(0);
    this.isGameActive.set(false);
    this.btnIsDisabled.set(false);
    clearInterval(this.intervalId());
    this.intervalId.set(undefined);
    this.isNewRecord.set(false);
    this.name.set('');
    this.nameForm.reset();
    this.showLeaderboard.set(false);
  }

  checkIfIsNewRecord() {
    const records = this.sortedRecords();
    this.isNewRecord.set(records.length < 5 || this.clicksPerMinute() > records[records.length - 1].clickPerMinute);
  }

  addRecord(event: Event) {
    event.preventDefault();
    const newRecord: Player = {
      id: Date.now(),
      name: this.name(),
      clickPerMinute: this.clicksPerMinute()
    };
    this.sortedRecords.set([...this.sortedRecords(), newRecord].sort((a: Player, b: Player) => b.clickPerMinute - a.clickPerMinute).slice(0, 5));
    localStorage.setItem('records', JSON.stringify(this.sortedRecords()));
    this.isNewRecord.set(false);
    this.name.set('');
    this.showLeaderboard.set(true);
    this.nameForm.reset();
  }

  loadFromLocalStorage() {
    const storedRecords = localStorage.getItem('records');
    if (storedRecords) {
      const records: Player[] = JSON.parse(storedRecords);
      this.sortedRecords.set(records);
    }
  }
}
