---
name: notion-guide
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers: [notion, notes, page, database, workspace]
---

<CRITICAL_REQUIREMENT>
**Notion OAuth tokens require workspace and page access permissions.**

## Always Check Workspace Access First:
Before creating or querying content:
1. Call appropriate search/list tool to discover available resources
2. Identify parent page/database IDs user has access to
3. Use those IDs for create/update operations

Example workflow:
```
# Step 1: Discover what's accessible
search_result = search_pages(query="")

# Step 2: Use accessible parent
parent_id = search_result[0].id

# Step 3: Create content
create_page(parent_id=parent_id, title="New Page", content="...")
```

❌ **DON'T** assume user has access to specific pages  
✅ **DO** search first, then use returned IDs
</CRITICAL_REQUIREMENT>

<NOTION_MCP_BASICS>
## Available Operations:
- **Pages**: Create, update, search, retrieve page content
- **Databases**: Query databases, create database entries
- **Blocks**: Add/update blocks (text, headings, lists, etc.)
- **Search**: Find pages and databases across workspace
- **Comments**: Read and add comments to pages

## Common Patterns:
1. **Create note from conversation**: Search workspace → Create page under accessible parent
2. **Query database**: Get database ID → Query with filters/sorts
3. **Update existing page**: Search for page → Get page ID → Update blocks
4. **Organize content**: Create child pages, link databases
</NOTION_MCP_BASICS>

<TROUBLESHOOTING>
If you encounter errors:

**"Unauthorized" or "Page not found":**
1. Search workspace first to verify access
2. User may need to share page with integration
3. Suggest: "Please share the parent page with your Notion integration"

**"Invalid parent":**
1. Parent ID may be incorrect or inaccessible
2. Search for valid parent pages
3. Use workspace root if needed

**Generic errors:**
1. Search Notion API documentation for error code
2. Check if operation requires specific permissions
3. Report: "Tried X, got error Y, here's what might help: Z"
</TROUBLESHOOTING>
