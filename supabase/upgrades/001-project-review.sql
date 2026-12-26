-- Project review: who delivered the work, and what is cleared for publication.
--
-- Run once in the Supabase SQL editor BEFORE deploying the site version that
-- reads these columns. Safe to re-run. It adds columns and changes no existing
-- content, and the site version before it ignores them.
--
-- Every existing project starts as 'unreviewed'. The new site version hides
-- unreviewed projects everywhere, so review them in /admin/work before or right
-- after the deployment. Nothing is deleted.
--
-- Going back: deploy the previous site version and leave the columns in place.
-- That version shows every published project again, so unpublish the ones that
-- are not cleared first.

begin;

alter table public.projects
    add column if not exists attribution      text    not null default 'unreviewed'
        check (attribution in ('unreviewed', 'corporate', 'individual', 'research')),
    add column if not exists evidence_cleared boolean not null default false,
    add column if not exists client_cleared   boolean not null default false,
    add column if not exists translations     jsonb;   -- { "id": { title, summary, … } } | null

commit;

-- Check afterwards. Every row should read: unreviewed, false, false.
select slug, is_published, attribution, evidence_cleared, client_cleared
from public.projects
order by sort_order;
