import axios from "axios";
import type { Note, NoteTag } from "../types/note";

const API = axios.create({
  baseURL: "https://notehub-public.goit.study/api",
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_NOTEHUB_TOKEN}`,
  },
});

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}
export async function fetchNotes({
  page,
  perPage,
  search,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const response = await API.get<FetchNotesResponse>("/notes", {
    params: { page, perPage, search },
  });

  return response.data;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  tag: NoteTag;
}

export async function createNote(newNote: CreateNoteInput): Promise<Note> {
  const response = await API.post<Note>("/notes", newNote);
  return response.data;
}

export async function deleteNote(id: string): Promise<Note> {
  const response = await API.delete<Note>(`/notes/${id}`);
  return response.data;
}
