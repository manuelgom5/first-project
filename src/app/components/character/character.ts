import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Validators } from '@angular/forms';
import GameCharacter from '../../interfaces/game-character';

@Component({
  selector: 'app-character',
  imports: [ReactiveFormsModule],
  templateUrl: './character.html',
})

export default class Character {
  characters = signal<GameCharacter[]>([]);
  character = signal<GameCharacter | null>(null);
  isNewCharacter = signal<boolean>(false);
  isDelete = signal<boolean>(false);
  messageTimeoutSubmit: number | undefined;
  messageTimeout: number | undefined;

  form = new FormGroup({
    'name': new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    'power': new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(1)]})
  });

  constructor() {
    this.loadCharacters();
  }

  loadCharacters() {
    const storedCharacters = localStorage.getItem('characters');
    if (storedCharacters) {
      this.characters.set(JSON.parse(storedCharacters));
    }
  }

  onSubmit() {
    if (this.messageTimeoutSubmit) {
      clearTimeout(this.messageTimeoutSubmit);
    }

    this.character.set({
       id: Date.now(),
      name: this.form.value.name!,
      power: Number(this.form.value.power)
    });

    if (this.characters().some(c => c.name === this.form.value.name)) {
      this.isNewCharacter.set(false);
      this.characters.set(this.characters().map(c => c.name === this.form.value.name ? this.character()! : c));
    } else {
      this.isNewCharacter.set(true);
      this.characters.set([...this.characters(), this.character()!])
    }
    this.characters.set([...this.characters()].sort((a, b) => b.power - a.power));
    localStorage.setItem('characters', JSON.stringify(this.characters()));

    this.form.reset();

    this.messageTimeoutSubmit = window.setTimeout(() => {
      this.character.set(null);
      this.isNewCharacter.set(false);
      this.messageTimeoutSubmit = undefined;
    }, 3000);
  }

  deleteCharacter(id: number) {
    this.isDelete.set(true);
    this.characters.update(list => list.filter(c => c.id !== id));
    localStorage.setItem('characters', JSON.stringify(this.characters()));

    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }

    this.messageTimeout = window.setTimeout(() => {
      this.isDelete.set(false);
      this.messageTimeout = undefined;
    }, 3000);
  }
}
