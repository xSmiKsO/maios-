import { entityStatuses } from "@maios/shared";

type Option = { id: string; title: string };

type ListFiltersProps = {
  q?: string;
  status?: string;
  projectId?: string;
  projectOptions?: Option[];
  includeProjectFilter?: boolean;
};

export function ListFilters({
  q = "",
  status = "",
  projectId = "",
  projectOptions = [],
  includeProjectFilter = false,
}: ListFiltersProps) {
  return (
    <form method="get" className="card form">
      <div className="form-grid">
        <label className="field">
          <span>Search</span>
          <input name="q" type="search" placeholder="Search..." defaultValue={q} />
        </label>

        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={status}>
            <option value="">All statuses</option>
            {entityStatuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        {includeProjectFilter ? (
          <label className="field">
            <span>Project</span>
            <select name="projectId" defaultValue={projectId}>
              <option value="">All projects</option>
              {projectOptions.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <button className="button" type="submit">
        Search
      </button>
    </form>
  );
}
