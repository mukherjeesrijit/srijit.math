<!-- title: Rank and nullity of an $m\times n$ matrix
subtitle: IIT 2026, question 32. Four statements about one matrix, and one idea that settles all of them.
published: 2026-12-17T04:27:37.316Z
updated: 2026-12-17T04:27:37.316Z -->

# Rank and nullity of an $m\times n$ matrix

Here is the problem.

> Let $A$ be an $m\times n$ real matrix with non-zero entries. Which of the following statements is/are true?
>
> 1. If $m<n$, then there is a non-zero $n\times1$ real matrix $X$ with $AX=\mathbf 0$.
> 2. If $m>n$, then $A^TA$ is a singular matrix.
> 3. If $n=1$ and $m>1$, then $AA^T$ has nullity $m-1$.
> 4. If there is an $n\times m$ matrix $B$ with $AB=I_m$ and an $n\times m$ matrix $C$ with $CA=I_n$, then $n=m$.

Before solving anything, read the keywords: $m<n$, $m>n$, nullity, $AX=0$, $A^TA$, $AA^T$, singular. They are all jumbled together, and every one of them is a way of asking *what is the rank of this matrix?* If these words do not wake up the linear algebra part of your brain, this problem is a good place to start building it.

## The one idea: rank–nullity

For an $m\times n$ matrix $A$,
$$\operatorname{nullity}(A)+\operatorname{rank}(A)=n,$$
the number of **columns**. The reason is that the null space and the row space both live in $\mathbb R^n$, they are perpendicular to each other, and together they fill $\mathbb R^n$.

Also, the rank can never be bigger than the smaller side: $\operatorname{rank}(A)\le\min(m,n)$.

## Statement 1: true

Take $m<n$. Then $\operatorname{rank}(A)\le m<n$, so
$$\operatorname{nullity}(A)=n-\operatorname{rank}(A)\ge n-m\ge1.$$
A non-zero nullity means a non-zero $X$ with $AX=0$. Done.

## A small fact we will need twice

Write $A$ by its columns, $A=[c_1\ c_2\ \cdots\ c_n]$. Every column of $AB$ is a combination of the columns of $A$. So the column space of $AB$ sits inside the column space of $A$, and
$$\operatorname{rank}(AB)\le\operatorname{rank}(A).$$
Same thing on the other side: every row of $CA$ is a combination of the rows of $A$, so
$$\operatorname{rank}(CA)\le\operatorname{rank}(A).$$
Multiply on the right: look at columns. Multiply on the left: look at rows.

## Statement 2: false

Take $m>n$. The matrix $A^TA$ is $n\times n$, and by the small fact its rank is at most $\operatorname{rank}(A)\le n$. So it *could* be singular, but nothing forces it to be. When the equality can hold, ask for a counterexample.

Try the smallest case, $n=1$, $m=2$:
$$A=\begin{pmatrix}1\\1\end{pmatrix},\qquad A^TA=\begin{pmatrix}2\end{pmatrix}.$$
Its determinant is $2\ne0$, so it is not singular. Statement 2 is false.

## Statement 3: true

Now $n=1$, so $A$ is one non-zero column, and $AA^T$ is an $m\times m$ matrix. Its rank is at most $\operatorname{rank}(A)=1$, and it is not zero (because $A\neq0$), so its rank is exactly $1$. By rank–nullity on an $m\times m$ matrix,
$$\operatorname{nullity}(AA^T)=m-1.$$

## Statement 4: true

We have $AB=I_m$, so $\operatorname{rank}(AB)=m$, and therefore
$$m=\operatorname{rank}(AB)\le\operatorname{rank}(A).$$
We have $CA=I_n$, so $\operatorname{rank}(CA)=n$, and therefore
$$n\le\operatorname{rank}(A).$$
But also $\operatorname{rank}(A)\le\min(m,n)$. Put these together: both $m$ and $n$ are at most $\min(m,n)$. If $m\ge n$, this says $m\le n$; if $n\ge m$, it says $n\le m$. Either way $m=n$.

So $A$ is square, and having a left inverse and a right inverse is the usual story of an invertible matrix.

## The answer

Statements **1, 3 and 4** are true; statement **2** is false.

## What to take from this problem

Everything came from two facts: $\operatorname{rank}+\operatorname{nullity}=n$ and $\operatorname{rank}(AB)\le\operatorname{rank}(A)$ (and the same for $CA$). The problem is really a revision of the fundamental subspaces: column space, row space and null space. Whenever you see a pile of statements about a matrix and its products with its transpose, count the rank first. Most of the statements answer themselves.

If you want to practise this idea, try the problems on rank and nullity on [srijitmath.com](https://srijitmath.com/problems/la-42/).
