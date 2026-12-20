# Syntax's Courses

The courses Syntax offers everyone, one `.syntax` file each: the course document the Syntax course core reads. `starters/` holds the courses offered when a person first arrives and on a friend's link; they are not in the Library by themselves.

## How Syntax Gets Them

Syntax does not read this folder directly. Its repository names one commit of this repository and every file's SHA-256 in [`courses/official.json`](https://github.com/syntax-platform/syntax/blob/next/courses/official.json). Installing Syntax downloads exactly those files, checks each one, and keeps a copy so it works offline after that. A change here reaches learners when Syntax's file is moved to the new commit (`npm run courses -- --update` in the Syntax repository) and that change is merged.

## Changing a Course

1. Edit the file, or make a new one with `npx syntax-course new <id> "<Name>"`. The command is in the Syntax repository, in `packages/course`.
2. Run `npx syntax-course check <file>`, and `npx syntax-course work <file>` after changing a keypad or tiles question.
3. Keep the course's `id`: learners' progress is saved by it.

## Licence

Not chosen yet, as for every Syntax repository.
