<!-- title: Rank and nullity of an $m\times n$ matrix
subtitle: IIT 2026, question 32. Four statements about one matrix.
published: 2026-12-17T04:27:37.316Z
updated: 2026-12-17T04:48:00.779Z -->

# Rank and nullity of an $m\times n$ matrix

The problem gives four statements about one matrix. Before trying any of them, I collected the keywords from the options: $m<n$, $m=n$, $m>n$, nullity, $AX=0$, $A^TA$, $AA^T$, singular. They are jumbled together, but each of them is a statement about the rank of $A$. If these words do not bring the linear algebra of rank and nullity to mind, this problem is a good place to start building it.

Here is the problem.

> Let $A$ be an $m\times n$ real matrix with non-zero entries. Which of the following statements is/are true?
>
> (a) If $m<n$, then there exists a non-zero $n\times1$ real matrix $X$ such that $AX=\mathbf 0$, where $\mathbf 0$ is the $m\times1$ zero matrix
>
> (b) If $m>n$, then $A^TA$ is a singular matrix
>
> (c) If $n=1$ and $m>1$, then $AA^T$ has nullity $m-1$
>
> (d) If there exists an $n\times m$ matrix $B$ such that $AB=I_m$ and an $n\times m$ matrix $C$ such that $CA=I_n$, then $n=m$

## Chain of thought

What do I need to know about rank? Statement (a) asks for a non-zero $X$ with $AX=0$, which says exactly that the null space is not $\{0\}$, that is, $\operatorname{nullity}(A)\ge 1$. Nullity and rank are tied together by the rank–nullity theorem,
$$\operatorname{nullity}(A)+\operatorname{rank}(A)=n,$$
the number of columns. This is the whole idea of the problem, so I want to see why it is true. Draw $\mathbb R^n$. The null space and the row space both live inside it. A vector $X$ is in the null space precisely when it is perpendicular to every row of $A$, so the two spaces are perpendicular, and together they fill $\mathbb R^n$. Their dimensions add up to $n$. I also need one cap, the rank can never exceed the smaller side, $\operatorname{rank}(A)\le\min(m,n)$, and there are two ways to see it: apply rank–nullity to $A$ and to $A^T$, or just note that the column space lives in $\mathbb R^m$ and the row space in $\mathbb R^n$.

The other statements involve products, $A^TA$, $AA^T$, $AB$, $CA$, so the next question is what happens to the rank when I multiply. Look at $AB$ one column at a time. Each column is a combination of the columns of $A$, so the column space of $AB$ sits inside the column space of $A$ and $\operatorname{rank}(AB)\le\operatorname{rank}(A)$. Do the same for $CA$ one row at a time: its rows are combinations of the rows of $A$, so $\operatorname{rank}(CA)\le\operatorname{rank}(A)$. Multiply on the right, look at columns. Multiply on the left, look at rows. With these two facts, three of the four statements follow in a line each.

Statement (b) is different from the others. As always I check dimensions first: $A^T$ is $n\times m$, so for $m>n$ the product $A^TA$ is $n\times n$ and its rank is at most $n$, so it *could* be singular, but could is not must. When a bound leaves room for equality, I look for the smallest counterexample instead of trying to prove it. Take $n=1$, $m=2$, $A=\binom11$. Then $A^TA=(2)$, which is not singular, and the statement is false.

## When is $A^TA$ singular?

The failure of statement (b) points at a better question. If $A^TAx=0$, then $0=x^TA^TAx=\|Ax\|^2$, so $Ax=0$. Hence $\ker(A^TA)=\ker(A)$ (the inclusion $\ker A\subseteq\ker A^TA$ is immediate; I leave it to you), and $A^TA$ is singular exactly when the columns of $A$ are linearly dependent. For $m>n$ either can happen, which is precisely why statement (b) is not forced.

Whenever a problem collects statements about a matrix and its products with its transpose, compute the rank first. Most of the statements then follow from the two facts above.

## The solution, written out

Two facts for a real $m\times n$ matrix $A$. (i) $\operatorname{nullity}(A)+\operatorname{rank}(A)=n$, and $\operatorname{rank}(A)\le\min(m,n)$. (ii) Every column of $AB$ is a combination of the columns of $A$, and every row of $CA$ is a combination of the rows of $A$, so $\operatorname{rank}(AB)\le\operatorname{rank}(A)$ and $\operatorname{rank}(CA)\le\operatorname{rank}(A)$.

(a) True. If $m<n$ then $\operatorname{rank}(A)\le m<n$, so $\operatorname{nullity}(A)\ge n-m\ge 1$, and there is a non-zero $X$ with $AX=0$.

(b) False. For $A=\binom11$ ($m=2>n=1$), $A^TA=(2)$ is not singular.

(c) True. For $n=1$, $A$ is a non-zero column, so $AA^T\ne0$ (a diagonal entry is $a_i^2>0$) and $\operatorname{rank}(AA^T)\le\operatorname{rank}(A)=1$. So $\operatorname{rank}(AA^T)=1$, and since $AA^T$ is $m\times m$, its nullity is $m-1$.

(d) True. From $AB=I_m$: $m=\operatorname{rank}(AB)\le\operatorname{rank}(A)$. From $CA=I_n$: $n\le\operatorname{rank}(A)$. But $\operatorname{rank}(A)\le\min(m,n)$, so $\max(m,n)\le\min(m,n)$ and $m=n$.

Answer: statements (a), (c) and (d) are true; statement (b) is false.

If you want to practise this idea, try this problem and its relatives on [srijitmath.com](https://srijitmath.com/problems/la-42/).
