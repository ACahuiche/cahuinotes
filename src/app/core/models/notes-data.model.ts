import { Note } from './note.model';
import { NoteFolder } from './note-folder.model';

export interface NotesData {
  version: number;
  notes: Note[];
  folders: NoteFolder[];
}