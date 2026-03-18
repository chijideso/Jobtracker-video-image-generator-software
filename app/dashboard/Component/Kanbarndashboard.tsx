"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { toastSuccess, toastError } from "@/app/helpers/toastHelper";
import { updateJobStatus } from "@/app/actions/jobActions";
import { ImageIcon } from "lucide-react"; // Import for fallback

const COLUMNS = ["Applied", "Interviewing", "Offer", "Rejected"];

// 1. Update Interface to include logo
interface Job {
  id: string;
  title: string;
  company: string;
  salary: string;
  status: string;
  description: string | null;
  logo?: {
    url: string;
    publicId: string;
  } | null;
}

export default function KanbanBoard({ initialJobs }: { initialJobs: Job[] }) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(true);
    setJobs(initialJobs);
  }, [initialJobs]);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    const originalJobs = [...jobs];
    const updatedJobs = jobs.map((job) =>
      job.id === draggableId ? { ...job, status: destination.droppableId } : job
    );
    setJobs(updatedJobs);

    try {
      const response = await updateJobStatus(draggableId, destination.droppableId);
      if (response.success) {
        toastSuccess(`Moved to ${destination.droppableId}`);
      } else {
        throw new Error();
      }
    } catch (err) {
      setJobs(originalJobs);
      toastError("Failed to save changes to database");
    }
  };

  if (!enabled) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {COLUMNS.map((col) => (
          <Droppable droppableId={col} key={col}>
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`p-4 rounded-xl min-h-[500px] transition-colors ${
                  snapshot.isDraggingOver ? "bg-zinc-200" : "bg-zinc-100"
                }`}
              >
                <h3 className="font-bold mb-4 text-zinc-700 flex items-center justify-between">
                  {col}
                  <span className="text-xs bg-zinc-300 px-2 py-0.5 rounded-full">
                    {jobs.filter((j) => j.status === col).length}
                  </span>
                </h3>

                <div className="space-y-3">
                  {jobs
                    .filter((j) => j.status === col)
                    .map((job, index) => (
                      <Draggable key={job.id} draggableId={job.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{ ...provided.draggableProps.style }}
                            className={`bg-white p-4 rounded-lg shadow-sm border transition-all ${
                              snapshot.isDragging 
                                ? "border-brand ring-2 ring-brand/20 shadow-lg" 
                                : "border-zinc-200"
                            }`}
                          >
                            {/* --- LOGO AND TITLE SECTION --- */}
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-70 h-80 rounded-md border bg-zinc-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                                {job.logo?.url ? (
                                  <img 
                                    src={job.logo.url} 
                                    alt={job.company} 
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <ImageIcon className="w-5 h-5 text-zinc-400" />
                                )}
                              </div>
                            </div>
                              <div>
                                <h4 className="font-semibold text-zinc-900 leading-tight">{job.title}</h4>
                                <p className="text-xs text-zinc-500">{job.company}</p>
                              </div>

                            {job.description && (
                              <p className="text-xs text-zinc-600 mt-2 line-clamp-2">{job.description}</p>
                            )}

                            <div className="flex items-center justify-between mt-3">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-2 py-1 rounded">
                                {job.salary || "No Salary"}
                              </span>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}