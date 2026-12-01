function ImportInstructions() {
    return (
        <section className="rounded-xl border border-(--border-primary) bg-(--bg-primary) p-4 text-sm text-(--text-secondary)">
            <div className="flex items-center gap-2 mb-3 text-(--text-primary)">
                <i className="fa fa-info-circle text-(--color-primary-600)" />
                <h2 className="font-semibold">How to use the issue importer</h2>
            </div>

            <ol className="list-decimal pl-5 space-y-2">
                <li>
                    Download the XLSX template and add one issue per row, or use <strong>Load by JQL</strong> to load existing issues.
                </li>
                <li>Upload the XLSX file. The rows are validated against Jira before anything is changed.</li>
                <li>Correct cells marked as invalid and select the rows you want to process.</li>
                <li>
                    Review the <strong>Import Status</strong> column and click <strong>Import</strong>.
                </li>
            </ol>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-(--border-primary) p-3">
                    <h3 className="font-medium text-(--text-primary) mb-2">Actions</h3>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Empty Issue Key: creates an issue.</li>
                        <li>Issue Key filled: updates the issue.</li>
                        <li>Issue Key with Clone = yes: creates a copy.</li>
                        <li>Issue Key with Delete = yes: permanently deletes it.</li>
                    </ul>
                </div>

                <div className="rounded-lg border border-(--border-primary) p-3">
                    <h3 className="font-medium text-(--text-primary) mb-2">Writing values</h3>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Leave a cell empty to keep its current value.</li>
                        <li>Type null to clear a value.</li>
                        <li>Separate multiple values with semicolons.</li>
                        <li>Use dates such as 2026-11-30 or 2026-11-30 14:30.</li>
                    </ul>
                </div>
            </div>

            <p className="mt-4 text-amber-700 dark:text-amber-400">
                <i className="fa fa-exclamation-triangle mr-2" />
                Jira imports cannot be undone. Export the grid as XLSX before applying destructive changes.
            </p>
        </section>
    );
}

export default ImportInstructions;
