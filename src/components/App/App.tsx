import css from "./App.module.css";
import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";

import { deleteNote, fetchNotes } from "../../services/noteService";
import NoteList from "../NoteList/NoteList";
import Pagination from "../Pagination/Pagination";
import SearchBox from "../SearchBox/SearchBox";

import { createNote } from "../../services/noteService";
import type { CreateNoteInput } from "../../services/noteService";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
const PER_PAGE = 12;

export default function App() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value.trim());
    setPage(1);
  }, 500);

  function handleSearchChange(value: string) {
    setSearchInput(value);
    debouncedSearch(value);
  }

  const { data, isPending, isError, isFetching } = useQuery({
    queryKey: ["notes", page, PER_PAGE, searchQuery],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: PER_PAGE,
        search: searchQuery || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notes"] }),
  });
  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  async function handleCreateNote(note: CreateNoteInput) {
    await createMutation.mutateAsync(note);
    setIsCreateModalOpen(false);
  }

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />
        {totalPages > 1 && (
          <Pagination
            totalPages={totalPages}
            currentPage={page}
            onPageChange={setPage}
          />
        )}

        <button
          className={css.button}
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
        >
          Create note +
        </button>
      </header>
      {isPending && <p>Loading notes...</p>}
      {isError && <p>Could not load notes.</p>}
      {isFetching && !isPending && <p>Updating notes...</p>}

      {notes.length > 0 && (
        <NoteList notes={notes} onDelete={(id) => deleteMutation.mutate(id)} />
      )}

      {!isPending && !isError && notes.length === 0 && <p>No notes found.</p>}
      {isCreateModalOpen && (
        <Modal onClose={() => setIsCreateModalOpen(false)}>
          <NoteForm
            onSubmit={handleCreateNote}
            onCancel={() => setIsCreateModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
