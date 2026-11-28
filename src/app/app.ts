import { Component } from '@angular/core';
import { NotesPage } from './features/notes/pages/notes-page/notes-page';

@Component({
  selector: 'app-root',
  imports: [NotesPage],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'notes';
}
