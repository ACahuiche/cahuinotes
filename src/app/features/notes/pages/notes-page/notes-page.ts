import { Component } from '@angular/core';
import { NotesSidebar } from '../../components/notes-sidebar/notes-sidebar';
import { NoteEditor } from '../../components/note-editor/note-editor';



@Component({
  selector: 'app-notes-page',
  imports: [NotesSidebar, NoteEditor],
  templateUrl: './notes-page.html',
  styleUrl: './notes-page.css',
})
export class NotesPage {

}
