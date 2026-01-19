# Project Documentation Management

## Documentation Locations

### Developer Documentation (`./docs/`)
Public-facing documentation for all developers (both using and not using Claude Code):

- **Project Overview** (`./docs/project-overview.md`): Project description, tech stack, deployment model
- **Code Standards** (`./docs/code-standards.md`): Technical standards and coding conventions
- **Codebase Summary** (`./docs/codebase-summary.md`): Architecture and directory structure
- **Development Roadmap** (`./docs/development-roadmap.md`): Living document tracking project phases, milestones, progress (if exists)
- **Project Changelog** (`./docs/project-changelog.md`): Detailed record of significant changes, features, fixes (if exists)
- **System Architecture** (`./docs/system-architecture.md`): System architecture diagrams and documentation (if exists)

### Claude Agent Documentation (`.claude/.docs/`)
Internal implementation patterns for Claude Code agents only:

- Detailed TypeScript patterns
- Component implementation guides
- Hook and service patterns
- Modal and table configuration
- Button styling conventions
- Constants and SCSS organization

**Note:** `.claude/.docs/` should NOT duplicate content from `./docs/` - they serve different audiences.

## Documentation Update Rules

### When to Update `./docs/`

**Always update developer documentation when:**
- New features are implemented (update relevant standards/patterns)
- Architecture changes (update codebase-summary.md or system-architecture.md)
- Coding standards change (update code-standards.md)
- Tech stack changes (update project-overview.md)
- Directory structure changes (update codebase-summary.md)

**Delegate to `docs-manager` agent for:**
- Major documentation overhauls
- Creating new documentation files
- Ensuring consistency across all docs

### When to Update `.claude/.docs/`

**Update agent documentation when:**
- New implementation patterns are established
- Component patterns change (modals, tables, etc.)
- File naming conventions change
- Service or hook patterns evolve

**Keep separate from `./docs/`** - these are detailed implementation guides for Claude agents, not general developer docs.

### Automatic Updates Required

- **After Feature Implementation**: Update roadmap progress (if exists), changelog entries
- **After Major Milestones**: Review and adjust roadmap phases, update success metrics
- **After Bug Fixes**: Document fixes in changelog with severity and impact
- **After Security Updates**: Record security improvements and version updates
- **Architecture Changes**: Update codebase-summary.md and system-architecture.md

### Documentation Triggers

The `project-manager` agent MUST update these documents when:
- A development phase status changes (e.g., from "In Progress" to "Complete")
- Major features are implemented or released
- Significant bugs are resolved or security patches applied
- Project timeline or scope adjustments are made
- External dependencies or breaking changes occur
- New patterns or standards are established

### Update Protocol

1. **Before Updates**: Always read current documentation status
2. **During Updates**:
   - Maintain version consistency and proper formatting
   - Keep `./docs/` and `.claude/.docs/` content separate
   - Update cross-references between docs
3. **After Updates**: Verify links, dates, and cross-references are accurate
4. **Quality Check**: Ensure updates align with actual implementation progress

### Plans

### Plan Location
Save plans in `./plans` directory with timestamp and descriptive name.

**Format:** Use naming pattern from `## Naming` section injected by hooks.

**Example:** `plans/251101-1505-authentication-and-profile-implementation/`

#### File Organization

```
plans/
├── 20251101-1505-authentication-and-profile-implementation/
    ├── research/
    │   ├── researcher-XX-report.md
    │   └── ...
│   ├── reports/
│   │   ├── scout-report.md
│   │   ├── researcher-report.md
│   │   └── ...
│   ├── plan.md                                # Overview access point
│   ├── phase-01-setup-environment.md          # Setup environment
│   ├── phase-02-implement-database.md         # Database models
│   ├── phase-03-implement-api-endpoints.md    # API endpoints
│   ├── phase-04-implement-ui-components.md    # UI components
│   ├── phase-05-implement-authentication.md   # Auth & authorization
│   ├── phase-06-implement-profile.md          # Profile page
│   └── phase-07-write-tests.md                # Tests
└── ...
```

#### File Structure

##### Overview Plan (plan.md)
- Keep generic and under 80 lines
- List each phase with status/progress
- Link to detailed phase files
- Key dependencies

##### Phase Files (phase-XX-name.md)
Fully respect the `./docs/development-rules.md` file.
Each phase file should contain:

**Context Links**
- Links to related reports, files, documentation

**Overview**
- Priority
- Current status
- Brief description

**Key Insights**
- Important findings from research
- Critical considerations

**Requirements**
- Functional requirements
- Non-functional requirements

**Architecture**
- System design
- Component interactions
- Data flow

**Related Code Files**
- List of files to modify
- List of files to create
- List of files to delete

**Implementation Steps**
- Detailed, numbered steps
- Specific instructions

**Todo List**
- Checkbox list for tracking

**Success Criteria**
- Definition of done
- Validation methods

**Risk Assessment**
- Potential issues
- Mitigation strategies

**Security Considerations**
- Auth/authorization
- Data protection

**Next Steps**
- Dependencies
- Follow-up tasks